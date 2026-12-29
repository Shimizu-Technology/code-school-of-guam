import { act, cleanup, fireEvent, render, screen } from '@testing-library/react'
import { afterEach, beforeEach, expect, test, vi } from 'vitest'
import { Lesson, PICTURE_LIMIT_MS } from '../components/home/lesson'
import { MockWorker } from './mock-worker'

/** Where each trail ended, every time the sky was drawn. One star, so one number says which sky is up. */
let trails: number[] = []
let files: { file: string; give: (ok?: boolean) => void }[] = []
/** The files the page gave up on. */
let stopped: string[] = []
const star = (end: number) => new Float32Array([0, 0.5, 1, end, 0]).buffer
const settle = (ms = 0) => act(async () => { await vi.advanceTimersByTimeAsync(ms) })
/** Hands over the two picture files, or fails them. */
const picture = async (ok = true) => { files.splice(0).forEach(({ give }) => give(ok)); await settle() }
const reply = () => document.querySelector('.d-go p')!.textContent!.replace(/\s+/g, ' ').trim()
const open = () => render(<div id="content" className="d"><Lesson day={null}><h1>Learn</h1></Lesson></div>)
const run = () => fireEvent.submit(document.querySelector('.d-lesson')!)

beforeEach(() => {
  vi.useFakeTimers()
  trails = []; files = []; stopped = []; MockWorker.all = []
  vi.stubGlobal('Worker', MockWorker)
  vi.stubGlobal('scrollTo', vi.fn())
  vi.stubGlobal('matchMedia', vi.fn(() => ({ matches: true, addEventListener: vi.fn(), removeEventListener: vi.fn() })))
  for (const name of ['IntersectionObserver', 'ResizeObserver']) vi.stubGlobal(name, class { observe() {} disconnect() {} })
  vi.stubGlobal('fetch', vi.fn((file: string, { signal }: { signal?: AbortSignal } = {}) => new Promise((done, fail) => {
    signal?.addEventListener('abort', () => { stopped.push(file); fail(signal.reason) })
    files.push({ file, give: (ok = true) => done({
      ok, status: ok ? 200 : 404, text: async () => (ok ? '0 0 0.5' : '<html>'), arrayBuffer: async () => star(1.75),
    }) })
  })))
  HTMLCanvasElement.prototype.getContext = (() => new Proxy({}, {
    get: (_, name) => (name === 'arc' ? (...at: number[]) => { if (at[2] > 50) trails.push(at[4]) } : () => ({ addColorStop() {} })),
    set: () => true,
  })) as never
  Object.defineProperties(HTMLCanvasElement.prototype, { clientWidth: { configurable: true, value: 400 }, clientHeight: { configurable: true, value: 300 } })
  const real = window.getComputedStyle
  vi.stubGlobal('getComputedStyle', (el: Element) => Object.assign(real(el), { getPropertyValue: (name: string) => ({ '--fit': '1', '--north': '50' })[name] ?? '' }))
})
afterEach(() => { cleanup(); vi.useRealTimers(); vi.unstubAllGlobals(); for (const size of ['clientWidth', 'clientHeight']) delete (HTMLCanvasElement.prototype as never)[size] })

test('when Python answers before the star picture arrives, the picture opens on that answer', async () => {
  open()
  fireEvent.change(screen.getByLabelText('hours, from 0 to 9'), { target: { value: '6' } })
  run()
  MockWorker.all[0].answer('', { trails: star(2.5) })
  await settle(2000)
  expect(trails).toEqual([])
  expect(reply()).toBe('Python ran. The sky is still loading.')
  await picture()
  expect(trails.at(-1)).toBeCloseTo(2.5)
  expect(trails.some((end) => Math.abs(end - 1.75) < 0.01)).toBe(false)
  expect(reply()).toBe('You ran Python. The sky turned 6 hours.')
})

test('if the star picture never arrives, the reply says so and Run asks for it again', async () => {
  open()
  await picture(false)
  expect(document.querySelector('canvas')!.getAttribute('aria-label')).toBe('The picture of the stars didn’t load.')
  run()
  expect(files.map(({ file }) => file)).toEqual(['/python/stars.txt', '/python/first.bin'])
  await picture(false)
  MockWorker.all[0].answer('', { trails: star(2.5) })
  await settle(2000)
  expect(reply()).toBe('The sky didn’t load. Press Run again.')
  run()
  await picture()
  MockWorker.all[0].answer('', { trails: star(2.5) })
  await settle(2000)
  expect(trails.at(-1)).toBeCloseTo(2.5)
  expect(reply()).toBe('You ran Python. The sky turned 3 hours.')
})

test('a star picture that hangs is given up on, and the next Run asks for it again', async () => {
  open()
  const both = ['/python/stars.txt', '/python/first.bin']
  await settle(PICTURE_LIMIT_MS - 1)
  run()
  // Still waiting, so Run doesn't ask twice.
  expect(files.map(({ file }) => file)).toEqual(both)
  MockWorker.all[0].answer('', { trails: star(2.5) })
  await settle(2000)
  expect(stopped).toEqual(both)
  expect(reply()).toBe('The sky didn’t load. Press Run again.')
  files = []
  run()
  expect(files.map(({ file }) => file)).toEqual(both)
  await picture()
  MockWorker.all[0].answer('', { trails: star(2.5) })
  await settle(2000)
  expect(trails.at(-1)).toBeCloseTo(2.5)
  expect(reply()).toBe('You ran Python. The sky turned 3 hours.')
  // It came, so the clock that would have stopped it is off.
  await settle(PICTURE_LIMIT_MS)
  expect(stopped).toEqual(both)
})

test('leaving Home stops the star picture that is still on its way', async () => {
  const { unmount } = open()
  expect(stopped).toEqual([])
  unmount()
  expect(stopped).toEqual(['/python/stars.txt', '/python/first.bin'])
})

test('a run that never ends is stopped, said plainly, and can be run again', async () => {
  open()
  await picture()
  run()
  expect(reply()).toBe('Starting Python for the first time.')
  await settle(10_000)
  expect(reply()).toBe('Still loading Python, the first time only.')
  MockWorker.all[0].begin()
  await settle(5000)
  expect(MockWorker.all[0].gone).toBe(true)
  expect(reply()).toBe('Stopped after 5 seconds. Press Run again.')
  run()
  expect(MockWorker.all).toHaveLength(2)
  MockWorker.all[1].answer('', { trails: star(2.5) })
  await settle(2000)
  expect(reply()).toBe('You ran Python. The sky turned 3 hours.')
})

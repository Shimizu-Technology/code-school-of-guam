import { readFileSync } from 'node:fs'
import { afterEach, beforeEach, expect, test, vi } from 'vitest'
import { act, cleanup, fireEvent, render, screen, within } from '@testing-library/react'
import { NoticeTry } from '../components/courses/notice-try'
import { QuotesTry } from '../components/courses/quotes-try'
import { ReportTry } from '../components/courses/report-try'
import { Courses } from '../components/home/courses'
import { Fix } from '../components/home/fix'
import { Lesson } from '../components/home/lesson'
import { COURSE_LAUNCH } from '../lib/course-launch'
import { parseOpening } from '../lib/facts'
import { buildHafaCodePythonLink, buildHafaCodePythonUrl, MAX_ENCODED_URL_LENGTH } from '../lib/hafa-code-link'
import { MockWorker } from './mock-worker'

beforeEach(() => {
  MockWorker.all = []
  vi.stubGlobal('Worker', MockWorker)
  vi.stubGlobal('matchMedia', vi.fn(() => ({ matches: true, addEventListener: vi.fn(), removeEventListener: vi.fn() })))
  vi.stubGlobal('fetch', vi.fn(() => new Promise(() => {})))
  vi.stubGlobal('IntersectionObserver', class { observe() {} disconnect() {} })
  Element.prototype.scrollIntoView = vi.fn()
})
afterEach(() => { cleanup(); vi.useRealTimers(); vi.unstubAllGlobals() })

test('Hafa Code links carry the program, and fall back to a plain link when it is too long', () => {
  const url = buildHafaCodePythonUrl('print("Håfa Adai!")\n', { title: 'Greeting', filename: 'main.py', starterKey: 'csg-site-greeting' })
  expect(url.startsWith('https://code.shimizu-technology.com/?lang=python#project=')).toBe(true)
  const hash = new URLSearchParams(url.split('#')[1])
  expect(JSON.parse(Buffer.from(hash.get('project')!, 'base64url').toString('utf8'))).toEqual({
    title: 'Greeting', kind: 'python', entryPath: 'main.py', files: [{ path: 'main.py', content: 'print("Håfa Adai!")\n' }],
  })
  expect(hash.get('starter')).toBe('csg-site-greeting')

  const medium = buildHafaCodePythonLink('x = 1\n'.repeat(1600), { starterKey: 'csg-medium' })
  expect(medium.truncated).toBe(false)
  expect(medium.url.length).toBeLessThanOrEqual(MAX_ENCODED_URL_LENGTH)
  const huge = buildHafaCodePythonLink('x = 1234567890\n'.repeat(4000), { starterKey: 'csg-huge' })
  expect(huge).toEqual({ truncated: true, url: 'https://code.shimizu-technology.com/?lang=python' })
})

test('the report loads no Python until someone uses it, runs the numbers typed, and sends them on to Hafa Code', () => {
  const { container } = render(<ReportTry />)
  expect(MockWorker.all).toHaveLength(0)
  const paper = container.querySelector<HTMLElement>('.t-paper')!

  const transport = screen.getByLabelText('Transport, in dollars') as HTMLInputElement
  fireEvent.focus(transport)
  expect(MockWorker.all).toHaveLength(1)
  expect(MockWorker.all[0].url).toBe('/python/worker.js')
  fireEvent.change(transport, { target: { value: '9x0' } })
  expect(transport.value).toBe('90')
  // The old answer is marked old until Python has run the new program.
  expect(paper.hasAttribute('data-old')).toBe(true)
  expect(screen.getByRole('status').textContent).toBe('You changed the program. Press Run.')

  fireEvent.submit(container.querySelector('form')!)
  const { code } = MockWorker.all[0].sent[0]
  expect(code).toContain('"Transport": 90,')
  expect(code).toContain('"Food": 61,')
  expect(screen.getByRole('status').textContent).toBe('Starting Python. Only the first run waits.')
  MockWorker.all[0].answer('Food: $61\nTransport: $90\nSupplies: $9\nTotal: $160\nOver by: $40\n')
  expect(container.querySelector('.t-big')!.textContent).toBe('Over by: $40')
  expect(container.querySelector('.t-paper')!.hasAttribute('data-old')).toBe(false)
  expect(screen.getByRole('status').textContent).toContain('ran lines 19 and 20')

  const link = new URLSearchParams(screen.getByRole('link', { name: 'Open in Hafa Code' }).getAttribute('href')!.split('#')[1])
  expect(JSON.parse(Buffer.from(link.get('project')!, 'base64url').toString('utf8')).files[0].content).toBe(code)
})

test('on a phone the result is beside Run, a second tap is just another run, and the lines it names open once', () => {
  const { container } = render(<ReportTry />)
  const beside = () => container.querySelector('.t-beside')!.textContent
  const rest = () => container.querySelector('.t-rest')!.hasAttribute('data-open')
  const run = () => within(container).getByRole('button', { name: /Run|Starting/ })
  expect(beside()).toBe('Can you go over?Change a number.')
  fireEvent.change(screen.getByLabelText('Food, in dollars'), { target: { value: '75' } })
  expect(beside()).toBe('You changed it.Press Run.')
  fireEvent.click(run())
  expect(beside()).toBe('Starting Pythonfor the first time.')
  fireEvent.click(run())
  const [python] = MockWorker.all
  const says = 'Food: $75\nTransport: $48\nSupplies: $9\nTotal: $132\nOver by: $12\n'
  expect(rest()).toBe(false)
  python.answer(says)
  python.answer(says)
  expect(python.sent).toHaveLength(2)
  expect(beside()).toBe('Over by: $12See the whole report')
  expect(container.querySelector('.t-beside a')!.getAttribute('href')).toBe('#report')
  expect(rest()).toBe(true)
  expect(Element.prototype.scrollIntoView).not.toHaveBeenCalled()
  // Folded away again, they stay folded.
  fireEvent.click(screen.getByRole('button', { name: 'Show less' }))
  fireEvent.click(run())
  python.answer(says)
  expect(rest()).toBe(false)
})

test('a tap on Run never moves the page, even when Run is half under the header. Enter in a number brings the answer back', () => {
  const { container } = render(<ReportTry />)
  const row = container.querySelector<HTMLElement>('.t-beside')!
  // jsdom lays nothing out, so say that the row is on the page and partly above the screen.
  Object.defineProperty(row, 'offsetParent', { value: container })
  row.getBoundingClientRect = () => ({ top: 48 }) as DOMRect
  const food = screen.getByLabelText('Food, in dollars')
  const run = within(container).getByRole('button', { name: 'Run' })
  const tap = () => { fireEvent.pointerDown(run); fireEvent.click(run); MockWorker.all[0].answer('Food: $61\nLeft: $2\n') }
  const enter = () => { fireEvent.keyDown(food, { key: 'Enter' }); fireEvent.submit(container.querySelector('form')!); MockWorker.all[0].answer('Food: $61\nLeft: $2\n') }
  tap()
  expect(row.scrollIntoView).not.toHaveBeenCalled()
  enter()
  expect(row.scrollIntoView).toHaveBeenCalledTimes(1)
  tap()
  expect(row.scrollIntoView).toHaveBeenCalledTimes(1)
})

test('an emptied number runs as 0 instead of breaking the program', () => {
  const { container } = render(<ReportTry />)
  fireEvent.change(screen.getByLabelText('Food, in dollars'), { target: { value: '' } })
  fireEvent.submit(container.querySelector('form')!)
  expect(MockWorker.all[0].sent[0].code).toContain('"Food": 0,')
})

test('if Python never loads, the page says so and Run tries again', () => {
  const { container } = render(<ReportTry />)
  fireEvent.submit(container.querySelector('form')!)
  act(() => MockWorker.all[0].onerror!())
  expect(MockWorker.all[0].gone).toBe(true)
  expect(screen.getByRole('status').textContent).toContain('Python didn’t load.')
  fireEvent.submit(container.querySelector('form')!)
  expect(MockWorker.all).toHaveLength(2)
})

test('loading and running are timed apart, and each ends in plain words and a Run that works', () => {
  vi.useFakeTimers()
  const { container } = render(<ReportTry />)
  const press = () => fireEvent.submit(container.querySelector('form')!)
  const pass = (ms: number) => act(() => { vi.advanceTimersByTime(ms) })
  const says = () => screen.getByRole('status').textContent
  press()
  pass(10_000)
  expect(says()).toBe('Still loading Python. Only the first run waits.')
  // Pressing again while it loads neither starts over nor hides that it is slow.
  press()
  expect(MockWorker.all).toHaveLength(1)
  expect(says()).toBe('Still loading Python. Only the first run waits.')
  pass(79_999)
  expect(MockWorker.all[0].gone).toBe(false)
  pass(1)
  expect(MockWorker.all[0].gone).toBe(true)
  expect(says()).toBe('Python took too long to load. Check your connection, then press Run again.')

  press()
  // Loading for 80 seconds is allowed. Running for more than 5 is not.
  pass(80_000)
  MockWorker.all[1].begin()
  pass(4999)
  expect(MockWorker.all[1].gone).toBe(false)
  pass(1)
  expect(MockWorker.all[1].gone).toBe(true)
  expect(says()).toBe('Python didn’t finish in 5 seconds, so we stopped it. Press Run again.')

  press()
  MockWorker.all[2].answer('Food: $61\nLeft: $2\n')
  expect(container.querySelector('.t-big')!.textContent).toBe('Left: $2')
  // The clock stops with the program.
  pass(200_000)
  expect(MockWorker.all[2].gone).toBe(false)
  expect(says()).toContain('ran lines 16 and 17')
})

test('the worker says when loading is over, before it runs the program', () => {
  const worker = readFileSync('public/python/worker.js', 'utf8')
  const [loaded, started, ran] = ['await put(mp, name)', 'postMessage({ id, started: true })', 'mp.runPython(code)'].map((step) => worker.indexOf(step))
  // A step that isn't there is at -1, which comes before everything. So first: all three are there.
  for (const at of [loaded, started, ran]) expect(at).toBeGreaterThanOrEqual(0)
  expect(loaded).toBeLessThan(started)
  expect(started).toBeLessThan(ran)
})

test('the notice and the quotes each have one wrong line, and say so only when it is found', () => {
  const notice = render(<NoticeTry />)
  const lines = within(notice.container).getAllByRole('button')
  for (const i of [0, 2, 3]) {
    fireEvent.click(lines[i])
    expect(within(notice.container).getByRole('status').textContent).toMatch(/Keep looking\.$/)
  }
  expect(notice.container.querySelector('[data-bad]')).toBeNull()
  fireEvent.click(lines[1])
  expect(within(notice.container).getByRole('status').textContent).toMatch(/^You caught it\. The notice says 3 p\.m\./)
  expect(lines[1].querySelector('s')!.textContent).toBe('1 p.m.')
  expect(lines[1].querySelector('ins')!.textContent).toBe('3 p.m.')
  expect(within(notice.container).getByRole('button', { name: 'AI said 1 p.m. The notice says 3 p.m.' })).toBe(lines[1])
  expect(notice.container.querySelector('blockquote')!.textContent).toContain('9:00 a.m. and 3:00 p.m.')
  notice.unmount()

  const quotes = render(<QuotesTry />)
  const prices = within(quotes.container).getAllByRole('button')
  for (const i of [0, 2]) {
    fireEvent.click(prices[i])
    expect(within(quotes.container).getByRole('status').textContent).toBe(`The AI read ${prices[i].textContent}. ${['Vendor A', '', 'Vendor C'][i]}’s quote says ${prices[i].textContent}. This one matches. Keep checking.`)
    expect(quotes.container.querySelector('.t-big')!.textContent).toBe(prices[i].textContent)
  }
  fireEvent.click(prices[1])
  expect(within(quotes.container).getByRole('status').textContent).toMatch(/^The AI read \$1,180\. Vendor B’s quote says \$1,810\. You caught it\./)
  expect(quotes.container.querySelector('.t-big')!.textContent).toBe('$1,810')
  // The corrected price keeps both amounts in its name, also after another price is opened.
  fireEvent.click(prices[0])
  expect(prices[1].getAttribute('aria-label')).toBe('The AI read $1,180. The quote says $1,810. Open Vendor B’s quote')
})

test('the bug on Home shows the old answers as old until the new sign has run', () => {
  const { container } = render(<Fix />)
  fireEvent.click(screen.getByLabelText('less than or equal to'))
  expect(container.querySelector('.d-check')!.hasAttribute('data-old')).toBe(true)
  fireEvent.submit(container.querySelector('form')!)
  expect(MockWorker.all[0].sent[0].code).toContain('if spent <= budget:')
  MockWorker.all[0].answer('fits\nfits\ntoo much\n')
  expect(container.querySelectorAll('[data-ok="true"]')).toHaveLength(3)
  expect(container.querySelector('.d-say')!.textContent).toMatch(/^You fixed it\./)
})

test('two quick runs: each answer is read with the sign that made it', () => {
  const { container } = render(<Fix />)
  const press = (sign: string) => { fireEvent.click(screen.getByLabelText(sign)); fireEvent.submit(container.querySelector('form')!) }
  const says = () => container.querySelector('.d-say')!.textContent
  const old = () => container.querySelector('.d-check')!.hasAttribute('data-old')
  press('less than or equal to')
  press('more than')
  const [python] = MockWorker.all
  expect(python.sent).toHaveLength(1)
  python.answer('fits\nfits\ntoo much\n')
  // This is the answer for <=, and > is on the page now, so it is old, and nobody is told that > fixed it.
  expect(old()).toBe(true)
  expect(says()).not.toMatch(/You fixed it|backwards/)
  expect(python.sent[1].code).toContain('if spent > budget:')
  python.answer('too much\ntoo much\nfits\n')
  expect(old()).toBe(false)
  expect(says()).toMatch(/^Now it’s backwards\./)
})

test('replays never show what was typed: the programs, their answers and their labels are masked', async () => {
  const { maskReplayAttribute } = await import('../app/providers')
  const { container } = render(<div id="content"><ReportTry /><Fix /><Lesson day={null}><h1>Learn</h1></Lesson></div>)
  for (const part of ['.t-report', '.t-say', '.t-paper', '.d-fix', '.d-say', '.d-check', '.d-clock', '.d-prog', '.d-go p', '.d-yours', '.d-turn', '.d-slide'])
    expect(container.querySelector(part)!.closest('[data-ph-mask]'), part).not.toBeNull()
  const slider = container.querySelector('.d-slide')!
  expect(maskReplayAttribute('aria-valuetext', slider.getAttribute('aria-valuetext')!, slider)).toMatch(/^[* ]+$/)
  expect(maskReplayAttribute('aria-label', container.querySelector('canvas')!.getAttribute('aria-label')!, container.querySelector('canvas')!)).toMatch(/^[* ]+$/)
  // Its handle's place (--at) is the number typed, and no mask covers a style, so replays leave the whole slider out.
  fireEvent.change(screen.getByLabelText('hours, from 0 to 9'), { target: { value: '6' } })
  expect(slider.getAttribute('style')).toContain('0.6666')
  const typed = Array.from(container.querySelectorAll('[data-ph-mask] [style]')).filter((el) => !el.closest('.ph-no-capture, .ph-no-record'))
  expect(typed.length).toBeGreaterThan(0)
  // Everything else that is styled as you type says only how long it is, which the stars of a mask say too.
  for (const el of typed) expect(el.getAttribute('style')).toMatch(/^(width: [\d.]+ch|(--[in]: \d+;? ?)+);?$/)
  expect(maskReplayAttribute('aria-label', 'Learn', container.querySelector('h1')!)).toBe('Learn')
})

test('Home gives Python a firm date and keeps both AI dates planned', () => {
  render(<Courses />)
  for (const key of ['python', 'ai-for-everyone', 'advanced-ai'] as const) {
    const course = COURSE_LAUNCH[key]
    const { month, day } = parseOpening(course)
    const card = screen.getByRole('heading', { name: course.title }).closest('article')!
    const price = 'price' in course ? course.price : 'Price coming'
    expect(card.querySelector('.c-when')!.textContent).toBe(`${key === 'python' ? (COURSE_LAUNCH.python.signup.open ? 'Opened' : 'Opens') : 'Planned for'} ${month.slice(0, 3)} ${day}\u00a0· ${price}`)
    expect(Array.from(card.querySelectorAll('a')).at(-1)!.getAttribute('href')).toBe(course.href)
  }
  expect(screen.getByRole('link', { name: 'Check yours' }).getAttribute('href')).toBe('/courses/advanced-ai#labs')
})

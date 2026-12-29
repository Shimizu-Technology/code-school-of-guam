import { afterEach, beforeEach, expect, test, vi } from 'vitest'
import { act, cleanup, fireEvent, render, screen, within } from '@testing-library/react'
import { NoticeTry } from '../components/courses/notice-try'
import { QuotesTry } from '../components/courses/quotes-try'
import { ReportTry } from '../components/courses/report-try'
import { Courses } from '../components/home/courses'
import { Fix } from '../components/home/fix'
import { COURSE_LAUNCH } from '../lib/course-launch'
import { parseOpening } from '../lib/facts'
import { buildHafaCodePythonLink, buildHafaCodePythonUrl, MAX_ENCODED_URL_LENGTH } from '../lib/hafa-code-link'

class MockWorker {
  static all: MockWorker[] = []
  sent: { id: number; code: string; use: string[] }[] = []
  gone = false
  onmessage: ((event: { data: unknown }) => void) | null = null
  onerror: (() => void) | null = null
  constructor(public url: string) { MockWorker.all.push(this) }
  postMessage(message: { id: number; code: string; use: string[] }) { this.sent.push(message) }
  terminate() { this.gone = true }
  answer(text: string, id = this.sent.at(-1)!.id) { act(() => this.onmessage!({ data: { id, ok: true, loaded: true, text } })) }
}
beforeEach(() => {
  MockWorker.all = []
  vi.stubGlobal('Worker', MockWorker)
  vi.stubGlobal('matchMedia', vi.fn(() => ({ matches: true, addEventListener: vi.fn(), removeEventListener: vi.fn() })))
  Element.prototype.scrollIntoView = vi.fn()
})
afterEach(() => { cleanup(); vi.unstubAllGlobals() })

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
  expect(paper.hasAttribute('data-ph-mask')).toBe(true)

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
  expect(notice.container.querySelector('blockquote')!.textContent).toContain('9:00 a.m. and 3:00 p.m.')
  notice.unmount()

  const quotes = render(<QuotesTry />)
  const prices = within(quotes.container).getAllByRole('button')
  for (const i of [0, 2]) {
    fireEvent.click(prices[i])
    expect(within(quotes.container).getByRole('status').textContent).toBe('This one matches. Keep checking.')
    expect(quotes.container.querySelector('.t-big')!.textContent).toBe(prices[i].textContent)
  }
  fireEvent.click(prices[1])
  expect(within(quotes.container).getByRole('status').textContent).toMatch(/^You caught it\./)
  expect(quotes.container.querySelector('.t-big')!.textContent).toBe('$1,810')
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

test('the course dates and prices on Home come from course-launch.ts, and stay "planned"', () => {
  render(<Courses />)
  for (const key of ['python', 'ai-for-everyone', 'advanced-ai'] as const) {
    const course = COURSE_LAUNCH[key]
    const { month, day } = parseOpening(course.openingDate)
    const card = screen.getByRole('heading', { name: course.title }).closest('article')!
    const price = 'price' in course ? course.price : 'Price coming'
    expect(card.querySelector('.c-when')!.textContent).toBe(`Planned for ${month.slice(0, 3)} ${day}\u00a0· ${price}`)
    expect(Array.from(card.querySelectorAll('a')).at(-1)!.getAttribute('href')).toBe(course.href)
  }
  expect(screen.getByRole('link', { name: 'Check yours' }).getAttribute('href')).toBe('/courses/advanced-ai#labs')
})

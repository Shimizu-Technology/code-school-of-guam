import { afterEach, expect, test, vi } from 'vitest'
import { act, cleanup, fireEvent, render, screen, within } from '@testing-library/react'
import { ChatWindow } from '../components/chat-window'

afterEach(() => {
  cleanup()
  vi.useRealTimers()
  vi.unstubAllGlobals()
  sessionStorage.clear()
})

function reply(text: string) {
  return new Response(JSON.stringify({ delta: text }) + '\n{"done":true}\n')
}

test('retry resends the failed question once without saving messages or including errors in history', async () => {
  sessionStorage.setItem('csg-chat-messages', 'old conversation')
  vi.stubGlobal('matchMedia', vi.fn(() => ({ matches: true })))
  const request = vi.fn()
    .mockResolvedValueOnce(new Response('{"delta":"partial"}\n'))
    .mockResolvedValueOnce(reply('A parent signs up and pays.'))
    .mockResolvedValueOnce(new Response('', { status: 429 }))
  vi.stubGlobal('fetch', request)
  const close = vi.fn()
  render(<ChatWindow onClose={close} />)
  fireEvent.click(screen.getByText('Can my teen join?'))
  const alert = await screen.findByRole('alert')
  expect(alert.textContent).toContain('couldn’t finish')
  expect(alert.textContent).not.toContain('partial')
  expect(within(alert).getByRole('link').getAttribute('href')).toBe('tel:+16714830219')
  fireEvent.click(within(alert).getByText('Try again'))
  await screen.findByText('A parent signs up and pays.')
  expect(request.mock.calls[1][1].body).toEqual(request.mock.calls[0][1].body)
  expect(screen.getAllByText('Can my teen join?')).toHaveLength(1)
  expect(sessionStorage.getItem('csg-chat-messages')).toBeNull()
  const input = screen.getByRole('textbox')
  fireEvent.change(input, { target: { value: 'When?' } })
  fireEvent.keyDown(input, { key: 'Enter' })
  expect((await screen.findByRole('alert')).textContent).toContain('Wait a minute')
  expect(JSON.parse(request.mock.calls[2][1].body).history).toEqual([
    { role: 'user', content: 'Can my teen join?' },
    { role: 'assistant', content: 'A parent signs up and pays.' },
  ])
  fireEvent.keyDown(document, { key: 'Escape' })
  expect(close).toHaveBeenCalledTimes(1)
})

test('answers wrap long words, scroll code and tables, and only link to approved destinations', async () => {
  const answer = [
    '```python',
    'expenses = {"food": 61, "transport": 48, "supplies": 9}  # a deliberately long line wider than the bubble',
    '```',
    '',
    '| Offer | Status |',
    '| --- | --- |',
    '| Python Fundamentals pilot | Invited |',
    '| March 2026 bootcamp | Closed |',
    '',
    'See [Python Fundamentals](/courses/python-fundamentals) or [(671) 483-0219](tel:+16714830219). [untrusted](https://example.org/) ![image](https://example.org/img)',
  ].join('\n')
  vi.stubGlobal('matchMedia', vi.fn(() => ({ matches: true })))
  vi.stubGlobal('fetch', vi.fn(async () => reply(answer)))
  render(<ChatWindow onClose={vi.fn()} />)
  fireEvent.click(screen.getByText('Which course is right for me?'))
  const log = screen.getByRole('log')
  await within(log).findByRole('table')
  expect(log.querySelector('img')).toBeNull()

  const table = within(log).getByRole('table')
  expect(within(table).getAllByRole('columnheader').map((cell) => cell.textContent)).toEqual(['Offer', 'Status'])
  expect(table.querySelectorAll('tbody tr')).toHaveLength(2)
  expect(table.parentElement!.className).toContain('overflow-x-auto')
  expect(log.textContent).not.toContain('| --- |')

  const pre = log.querySelector('pre')!
  expect(pre.className).toContain('overflow-x-auto')
  expect(pre.textContent).toContain('expenses = {')

  const bubble = pre.closest('.chat-markdown')!.parentElement!
  expect(bubble.className).not.toMatch(/\boverflow-hidden\b/)
  expect(bubble.className).toContain('min-w-0')
  expect(bubble.className).toContain('[overflow-wrap:anywhere]')

  const links = Array.from(log.querySelectorAll('a'))
  expect(links.map((link) => link.getAttribute('href'))).toEqual(['/courses/python-fundamentals', 'tel:+16714830219'])
  expect(links[0].target).toBe('_blank')
  expect(links[1].hasAttribute('target')).toBe(false)
  expect(links[1].hasAttribute('rel')).toBe(false)
  for (const label of ['You', 'Assistant']) expect(within(log).getByRole('img', { name: label })).toBeTruthy()
  for (const link of links) {
    expect(link.className).toContain('break-words')
    expect(link.className).not.toContain('break-all')
  }
})

test('chat controls are touch sized and the message field does not trigger iOS focus zoom', () => {
  sessionStorage.clear()
  vi.stubGlobal('matchMedia', vi.fn(() => ({ matches: true })))
  render(<ChatWindow onClose={vi.fn()} />)
  const input = screen.getByRole('textbox', { name: 'Message the Code School assistant' })
  expect(input.className).toContain('text-base')
  for (const button of screen.getAllByRole('button')) expect(button.getAttribute('type')).toBe('button')
  expect(input.className).not.toMatch(/\btext-sm\b/)
  for (const name of ['Close chat', 'Expand chat', 'Send message']) {
    const control = screen.getByRole('button', { name })
    expect(control.className).toContain('h-11')
    expect(control.className).toContain('w-11')
  }
  const dialog = screen.getByRole('dialog')
  expect(dialog.className).toContain('csg-chat-window')
  expect(dialog.className).not.toContain('transition-all')
})

test('sends, times out and retries without AbortSignal.any, cancelling silently on close', async () => {
  vi.useFakeTimers()
  vi.stubGlobal('matchMedia', vi.fn(() => ({ matches: true })))
  class LegacySignal extends AbortSignal {}
  Object.defineProperty(LegacySignal, 'any', { value: undefined })
  vi.stubGlobal('AbortSignal', LegacySignal)
  const fetchMock = vi.fn((_url: string, { signal }: RequestInit) => new Promise<Response>((_, reject) => {
    signal!.addEventListener('abort', () => reject(new DOMException('Cancelled', 'AbortError')))
  })).mockResolvedValueOnce(reply('Ready.'))
  vi.stubGlobal('fetch', fetchMock)
  const { unmount } = render(<ChatWindow onClose={vi.fn()} />)
  await act(async () => { fireEvent.click(screen.getByText('Can my teen join?')) })
  expect(screen.getByText('Ready.')).toBeTruthy()
  fireEvent.change(screen.getByRole('textbox'), { target: { value: 'When?' } })
  fireEvent.keyDown(screen.getByRole('textbox'), { key: 'Enter' })
  await act(async () => { await vi.advanceTimersByTimeAsync(40_000) })
  expect(fetchMock.mock.calls[1][1].signal!.aborted).toBe(true)
  fireEvent.click(screen.getByText('Try again'))
  expect(fetchMock.mock.calls[2][1].signal!.aborted).toBe(false)
  await act(async () => { unmount() })
  expect(fetchMock.mock.calls[2][1].signal!.aborted).toBe(true)
  expect(vi.getTimerCount()).toBe(0)
})

test('the signup link supplies its own label', async () => {
  vi.stubGlobal('matchMedia', vi.fn(() => ({ matches: true })))
  vi.stubGlobal('fetch', vi.fn(async () => reply('Get Python updates here: [Get Python updates](/courses?course=python#course-interest)')))
  render(<ChatWindow onClose={vi.fn()} />)
  fireEvent.click(screen.getByText('Can my teen join?'))
  const link = await within(screen.getByRole('log')).findByRole('link')
  expect(link.parentElement!.textContent).toBe('Get Python updates')
})

test('the widget displays approved links but sends action tags with the next question', async () => {
  vi.stubGlobal('matchMedia', vi.fn(() => ({ matches: true })))
  const request = vi.fn()
    .mockResolvedValueOnce(reply('Try [Hafa Code](https://code.shimizu-technology.com/). [Get Python updates](/courses?course=python#course-interest)'))
    .mockResolvedValueOnce(reply('Done.'))
  vi.stubGlobal('fetch', request)
  render(<ChatWindow onClose={vi.fn()} />)
  fireEvent.click(screen.getByText('Which course is right for me?'))
  await screen.findByRole('link', { name: 'Get Python updates' })
  const input = screen.getByRole('textbox')
  fireEvent.change(input, { target: { value: 'How much is Python and how do I sign up?' } })
  fireEvent.keyDown(input, { key: 'Enter' })
  await screen.findByText('Done.')
  expect(JSON.parse(request.mock.calls[1][1].body).history[1]).toEqual({
    role: 'assistant', content: 'Try {{editor}}. {{signup}}',
  })
})

test('only explicit canonical link markup reaches the browser, never automatic links or references', async () => {
  const text = [
    'https://code.shimizu-technology.com/ <https://code.shimizu-technology.com/> ana@example.com',
    '[typed](/courses) [reference][id]',
    '',
    '[id]: /courses',
    '',
    '```python',
    'print("ana@example.com", "https://code.shimizu-technology.com/")',
    '```',
    'This prints: `https://code.shimizu-technology.com/`.',
    '[Compare courses](/courses)',
  ].join('\n')
  vi.stubGlobal('matchMedia', vi.fn(() => ({ matches: true })))
  vi.stubGlobal('fetch', vi.fn(async () => reply(text)))
  render(<ChatWindow onClose={vi.fn()} />)
  fireEvent.click(screen.getByText('Which course is right for me?'))
  const log = screen.getByRole('log')
  await within(log).findByRole('link', { name: 'Compare courses' })
  expect(log.querySelector('code')?.textContent).toContain('ana@example.com')
  expect(log.querySelector('p code')?.textContent).toBe('https://code.shimizu-technology.com/')
  expect(within(log).getAllByRole('link').map(a => a.textContent)).toEqual(['Compare courses'])
})

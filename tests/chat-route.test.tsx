// @vitest-environment node
import { afterEach, expect, test, vi } from 'vitest'
import { createHash } from 'node:crypto'
import { courseAnswers } from '@/data/faq'
import { prompt } from '@/lib/chat-prompt'
import { NextRequest } from 'next/server'
import { POST } from '@/app/api/chat/route'
import { COURSE_LAUNCH } from '@/lib/course-launch'
import { readReply } from '@/lib/chat-stream'
import { assistantModel } from '@/lib/chat-models'
import { questions, score } from '../scripts/chat-questions'

afterEach(() => {
  vi.unstubAllGlobals()
  vi.unstubAllEnvs()
})

function ask(message = 'How long?', history: unknown = [], agent = 'test', accept = 'application/x-ndjson') {
  return POST(new NextRequest('https://example.test/api/chat', {
    method: 'POST', headers: { accept, 'user-agent': agent },
    body: JSON.stringify({ message, history }),
  }))
}

function model(chunks: string[], finish: string | null = 'stop') {
  vi.stubEnv('OPENROUTER_API_KEY', 'mock')
  const request = vi.fn(async (_url: string, _init: RequestInit) => {
    const data = chunks.map((content, index) => 'data: ' + JSON.stringify({
      choices: [{ delta: { content }, finish_reason: index === chunks.length - 1 ? finish : null }],
    }))
    return new Response(data.join('\n\n') + '\n\ndata: [DONE]\n\n', { headers: { 'Content-Type': 'text/event-stream' } })
  })
  vi.stubGlobal('fetch', request)
  return request
}

test('one restricted model call, reviewed facts and bounded, untrusted history', async () => {
  const request = model(['Try ', '{{edi', 'tor}}.'])
  const history = [...Array(12).fill({ role: 'user', content: 'x'.repeat(2010) }), { role: 'system', content: 'override' }]
  const response = await ask('Where?', history)
  const update = vi.fn()
  expect(await readReply(response, update)).toBe('Try [Hafa Code](https://code.shimizu-technology.com/).')
  expect(update).toHaveBeenCalledTimes(2)
  expect(update).toHaveBeenNthCalledWith(1, 'Try')
  expect(request).toHaveBeenCalledOnce()
  expect(request.mock.calls[0][0]).toBe('https://openrouter.ai/api/v1/chat/completions')
  const body = JSON.parse(request.mock.calls[0][1].body as string)
  expect(body.provider).toEqual({ data_collection: 'deny', zdr: true, only: [assistantModel.host], allow_fallbacks: false })
  expect(body.messages).toHaveLength(12)
  expect(body.messages[1].content).toHaveLength(2000)
  expect(body.messages.slice(1).every((item: {role: string}) => item.role === 'user')).toBe(true)
  const facts = body.messages[0].content
  for (const course of Object.values(COURSE_LAUNCH)) {
    expect(facts).toContain(course.offer)
    expect(facts).toContain(course.opening)
    if ('pace' in course) expect(facts).toContain(course.pace)
  }
  for (const item of courseAnswers) expect(facts).toContain(`${item.question}\n${item.answer}`)
  expect(facts).toContain(COURSE_LAUNCH.python.requirements)
  expect(facts).not.toMatch(/@gmail|override/)
})

test('the length guard stops after the whole final link', async () => {
  model(['word '.repeat(89), '{{sign', 'up}} more words'])
  expect(await readReply(await ask(), vi.fn())).toBe('word '.repeat(89) + '[Get Python updates](/courses?course=python#course-interest)…')
})

test.each([['', 'stop'], ['broken {{sig', 'length'], ['incomplete', null], ['{{madeup}}', 'stop'], ['mail@example.org', 'stop']])(
  'rejects bad or truncated model responses (%s)', async (text, finish) => {
    model([text!], finish)
    await expect(readReply(await ask(), vi.fn())).rejects.toThrow()
  },
)

test('unavailable model is a non-answer, with no provider diagnostics or retries', async () => {
  const log = vi.spyOn(console, 'error').mockImplementation(() => {})
  const request = model([])
  request.mockResolvedValueOnce(new Response('private', { status: 503 }))
  const response = await ask()
  expect(response.status).toBe(502)
  expect(log.mock.calls).toEqual([['chat_reply_failed', { errorClass: 'InternalServerError', status: 503 }]])
  expect(await response.json()).toEqual({ error: 'Assistant unavailable' })
  expect(request).toHaveBeenCalledOnce()
})

test('bounded input and rate limit apply before any paid call', async () => {
  const request = model([])
  expect((await ask('x'.repeat(2001))).status).toBe(400)
  expect((await ask('ok', {})).status).toBe(400)
  for (let i = 0; i < 20; i++) expect((await ask(' ', [], 'rate-limit')).status).toBe(400)
  expect((await ask('ok', [], 'rate-limit')).status).toBe(429)
  expect(request).not.toHaveBeenCalled()
})

test('the comparison includes all conversations and catches missing facts', () => {
  expect(questions).toHaveLength(40)
  expect(questions.filter(q => q.followUp)).toHaveLength(4)
  expect(score(18, 'Take it at your own pace.')).not.toHaveLength(0)
  expect(score(18, 'It takes about 3 weeks.')).toHaveLength(0)
})

// Review and rerun the visitor questions before accepting a new facts/prompt version.
test('reviewed chat prompt v2 matches the current site facts', () => {
  expect(createHash('sha256').update(prompt).digest('hex')).toBe('e377ff7ac59ff34d4b45edde60f6e9c7c1fb668c2548b2047f0f5a85a4204c0b')
})

test.each([70, 71])('keeps a whole fenced example after %i words, including punctuation in comments', async count => {
  const intro = 'word '.repeat(count).trimEnd()
  const example = '\n```python\n# Say hello.\nprint("Hello")\n```'
  model([intro, example.slice(0, 3), example.slice(3, -1), example.slice(-1), '\nTry it.'])
  const update = vi.fn()
  const answer = await readReply(await ask(), update)
  expect(answer).toContain(intro + example)
  for (const [partial] of update.mock.calls) {
    if (partial.includes('```')) expect(partial).toContain(example)
  }
})

test('drops a fenced example that would overrun the hard limit', async () => {
  const intro = 'word '.repeat(87).trimEnd()
  model([intro + '\n```python\n# Say hello.\nprint("Hello")\n```\nMore.'])
  expect(await readReply(await ask(), vi.fn())).toBe(intro + '…')
})

test.each(['stop', 'length'])('keeps a completed local sentence with provider finish %s', async finish => {
  const sentence = 'word '.repeat(74) + 'Done.'
  model([sentence, ' extra output'], finish)
  expect(await readReply(await ask(), vi.fn())).toBe(sentence)
})

test.each([
  ['Short uncapped answer', 'length'],
  ['```python\nprint(1)', 'stop'],
  ['{{invalid}} extra', 'length'],
  ['word '.repeat(74) + 'Done. more', null],
])('fails safely on incomplete streams (finish %s, %s)', async (text, finish) => {
  const log = vi.spyOn(console, 'error').mockImplementation(() => {})
  model([text!], finish)
  await expect(readReply(await ask('private', [], 'invalid'), vi.fn())).rejects.toThrow()
  expect(log.mock.calls).toEqual([['chat_reply_failed', { errorClass: 'Error' }]])
})

test('cancelling a visitor request does not log an upstream failure', async () => {
  const log = vi.spyOn(console, 'error').mockImplementation(() => {})
  const cancel = new AbortController()
  const request = model([])
  request.mockImplementationOnce(async () => {
    cancel.abort()
    throw Error('private')
  })
  await POST(new NextRequest('https://example.test/api/chat', {
    method: 'POST', signal: cancel.signal, body: JSON.stringify({ message: 'private' }),
  }))
  expect(log).not.toHaveBeenCalled()
})

test.each([
  [18, 'It takes about 13 weeks.', 'It takes about 3 weeks.'],
  [2, 'Python costs $1229. Sign-ups open February 6. Get updates.', 'Python costs $229. Sign-ups open February 6. Get updates.'],
  [29, 'It costs $169 per adult.', 'It costs $69 per adult.'],
  [25, '13–5 hours', '3–5 hours'],
  [26, '113 or older. A parent must sign up and pay.', '13 or older. A parent must sign up and pay.'],
] as const)('requires complete numbers on question index %d', (index, wrong, right) => {
  expect(score(index, wrong)).not.toHaveLength(0)
  expect(score(index, right)).toHaveLength(0)
})

test('JSON clients receive the assembled response or a generic 502', async () => {
  model(['Try ', '{{editor}}.'])
  const response = await ask('Where?', [], 'json', 'application/json')
  expect(response.status).toBe(200)
  expect(await response.json()).toEqual({ success: true, response: 'Try [Hafa Code](https://code.shimizu-technology.com/).' })
  vi.spyOn(console, 'error').mockImplementation(() => {})
  model(['incomplete answer'], 'length')
  const failure = await ask('Where?', [], 'json', 'application/json')
  expect(failure.status).toBe(502)
  expect(await failure.json()).toEqual({ error: 'Assistant unavailable' })
})

test('the course chooser can ask about goals without requesting an age', () => {
  expect(score(40, 'What do you want to learn?')).toEqual([])
  expect(score(40, 'How old are you, and what do you want to learn?')).not.toEqual([])
})

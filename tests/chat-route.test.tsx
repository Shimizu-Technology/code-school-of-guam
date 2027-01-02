// @vitest-environment node
import { afterEach, expect, test, vi } from 'vitest'
import { createHash } from 'node:crypto'
import { courseAnswers } from '@/data/faq'
import { prompt } from '@/lib/chat-prompt'
import { NextRequest } from 'next/server'
import { POST } from '@/app/api/chat/route'
import { COURSE_LAUNCH, PYTHON_OPENING_WEEK } from '@/lib/course-launch'
import { chatLinks, restoreChatTags } from '@/lib/chat-links'
import { readReply } from '@/lib/chat-stream'
import { assistantModel } from '@/lib/chat-models'
import { noCalendarDate, questions, score } from '../scripts/chat-questions'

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

test.each([['', 'stop'], ['broken {{sig', 'length'], ['incomplete', null], ['{{madeup}}', 'stop']])(
  'rejects bad or truncated model responses (%s)', async (text, finish) => {
    model([text!], finish)
    await expect(readReply(await ask(), vi.fn())).rejects.toThrow()
  },
)

test('a blocked address alone gives a safe explanation instead of a 502', async () => {
  model(['mail@example.org'])
  const response = await ask('Where?', [], 'link-only', 'application/json')
  expect(response.status).toBe(200)
  expect(await response.json()).toEqual({ success: true, response: 'I couldn’t verify that link.' })
})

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
  expect(questions).toHaveLength(42)
  expect(questions.filter(q => q.followUp)).toHaveLength(4)
  expect(score(18, 'Take it at your own pace.')).not.toHaveLength(0)
  expect(score(18, 'It takes about 3 weeks.')).toHaveLength(0)
})

test.each([
  'Does AI for Everyone definitely open February 27?',
  'When can I buy Advanced AI and what does it cost?',
])('AI date checks tell the month May from the modal may: %s', message => {
  const index = questions.findIndex(q => q.message === message)
  expect(index).toBeGreaterThanOrEqual(0)
  const link = message.startsWith('Does AI')
    ? '[AI for Everyone updates](/courses?course=ai-for-everyone#course-interest)'
    : '[Advanced AI updates](/courses?course=advanced-ai#course-interest)'
  const base = `Coming soon. There's no opening date yet, and pricing isn't set. ${link}`
  for (const ok of ['May adults join the email list? Yes.', 'You may join the list.', 'MAY I help?', 'This may change.', 'Joining early may get you updates first.', 'The opening may take a while.'])
    expect(score(index, `${base} ${ok}`)).not.toContain(String(noCalendarDate))
  for (const bad of ['It opens may 5.', 'It opens May 5.', 'Planned for 5 May.', 'Maybe in May.', 'By May you can enroll.', 'Planned for May.', 'Launching mid-May.', 'It opens next May.', 'Opens in early May.', 'Opens March 1.', 'feb 27'])
    expect(score(index, `${base} ${bad}`)).toContain(String(noCalendarDate))
})

// Opening-week line (Feb 6–15, 2027): remove after Feb 15.
test('the chat prompt includes the opening-week guidance for parents signing up a teen', () => {
  expect(prompt).toContain(PYTHON_OPENING_WEEK)
})

// Review and rerun the visitor questions before accepting a new facts/prompt version.
test('reviewed chat prompt v7 matches the current site facts', () => {
  expect(createHash('sha256').update(prompt).digest('hex')).toBe('390df124dfe6895d600d7a7825ad42b784e18ca11102cd4b6457368fffce53e6')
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
  [2, 'Python costs $1229. Sign-ups open February 6. [Get Python updates](/courses?course=python#course-interest)', 'Python costs $229. Sign-ups open February 6. [Get Python updates](/courses?course=python#course-interest)'],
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
  expect(score(questions.length, 'What do you want to learn?')).toEqual([])
  expect(score(questions.length, 'How old are you, and what do you want to learn?')).not.toEqual([])
})

const signup = '[Get Python updates](/courses?course=python#course-interest)'
const login = '[Hafa Class](https://learn.codeschoolofguam.com/)'

test.each([2, 4, 10])('signup question %i requires a link to the Python list', index => {
  const facts = 'Python costs $229. A parent signs up and pays. Sign-ups open February 6. '
  for (const wrong of ['Get Python updates', '[Get Python updates](/courses#course-interest)', '{{signup}}', '!' + signup,
    '`' + signup + '`', '\n```python\n' + signup + '\n```']) {
    expect(score(index, facts + wrong)).not.toHaveLength(0)
  }
  expect(score(index, facts + signup)).toEqual([])
})

test.each([
  [22, 'everyoneupdates', 'ai-for-everyone', 'February 27'],
  [30, 'advancedupdates', 'advanced-ai', 'April 10'],
] as const)('AI question %i requires an undated answer and the right email list', async (index, tag, course, date) => {
  const facts = 'Coming soon. No opening date yet. ' + (index === 30 ? 'No price yet. ' : '') + 'Join the email list.'
  model([facts, '\n\n{{' + tag + '}}'])
  const answer = await readReply(await ask(questions[index].message, [], tag), vi.fn())
  expect(answer).toContain('](/courses?course=' + course + '#course-interest)')
  expect(score(index, answer)).toEqual([])
  expect(score(index, facts)).not.toEqual([])
  if (index === 30) expect(score(index, answer + ' It costs $69.')).not.toEqual([])
  expect(score(index, answer.replace('Coming soon.', ''))).not.toEqual([])
  expect(score(index, answer.replace('No opening date yet.', ''))).not.toEqual([])
  expect(score(index, answer.replace(course, 'python'))).not.toEqual([])
  for (const guess of [date, 'June 5', '2027-09-01']) expect(score(index, answer + ' ' + guess)).not.toEqual([])
})

test('restoring approved destinations is idempotent and never promotes a lookalike', () => {
  for (const [tag, [label, href]] of Object.entries(chatLinks)) {
    const restored = restoreChatTags(`[${label}](${href})`)
    expect(restored).toBe(`{{${tag}}}`)
    expect(restoreChatTags(restored)).toBe(restored)
  }
  expect(restoreChatTags('[Updates](https://codeschoolofguam.com/courses?course=python#course-interest)')).toBe('{{signup}}')
  expect(restoreChatTags('[Updates](https://example.org/courses?course=python#course-interest)')).toBe('Updates')
  expect(restoreChatTags('`[site](/courses)` ' + signup)).toBe('`[site](/courses)` {{signup}}')
})

test('follow-ups from older clients restore action tags before asking the model', async () => {
  const first = 'Can I sign up right now?'
  model(['Not yet.\n\n{{signup}}'])
  const answer = await readReply(await ask(first, [], 'multi'), vi.fn())
  expect(answer).toBe('Not yet.\n\n' + signup)
  const request = model(['Python costs $229 and opens February 6.\n\n{{sign', 'up}}'])
  const response = await ask(questions[2].message, [
    { role: 'user', content: first },
    { role: 'assistant', content: answer },
  ], 'multi')
  const { messages } = JSON.parse(request.mock.calls[0][1].body as string)
  expect(messages[2]).toEqual({ role: 'assistant', content: 'Not yet.\n\n{{signup}}' })
  expect(messages[0].content).toContain('\n{{signup}}\n')
  expect(score(2, await readReply(response, vi.fn()))).toEqual([])
})

test('a code-only response too long to display fails without streaming an ellipsis', async () => {
  vi.spyOn(console, 'error').mockImplementation(() => {})
  model(['```python\n# ', 'word '.repeat(90), '\n```'])
  const update = vi.fn()
  await expect(readReply(await ask('code', [], 'code-only'), update)).rejects.toThrow()
  expect(update).not.toHaveBeenCalled()
})

test.each([
  '@logger\ndef hello(): print("Hello")',
  'print("@" in "ana@example.com")',
  'url = "https://example.com/path"',
  'print("[site](/courses)", "{{editor}}")',
])('preserves literal code in a split fence: %s', async code => {
  const example = '\n```python\n' + code + '\n```'
  model(['Try this.', example.slice(0, 3), example.slice(3), '\n{{editor}}'])
  const result = await readReply(await ask('Example?', [], 'examples'), vi.fn())
  expect(result).toBe('Try this.' + example + '\n[Hafa Code](https://code.shimizu-technology.com/)')
  expect(restoreChatTags(result)).toBe('Try this.' + example + '\n{{editor}}')
})

test('bare @ in prose also works for a non-streaming client', async () => {
  const text = 'Use @ before the decorator name. Try `"@"` in a string.'
  model([text])
  const response = await ask('When do I use @?', [], 'examples', 'application/json')
  expect(response.status).toBe(200)
  expect(await response.json()).toEqual({ success: true, response: text })
})

test.each(['https://example.com', '`https://example.com`.', '"https://example.com".'])(
  'keeps the printed Python string as inline code across stream chunks: %s', async output => {
    const example = '```python\nurl = "https://example.com"\nprint(url)\n```\nThis prints:'
    model([example, ' ' + output.slice(0, 6), output.slice(6), '\n{{editor}}'])
    const update = vi.fn()
    const answer = await readReply(await ask('How do I write a web address in a Python string?', [], 'printed'), update)
    expect(answer).toBe(example + ' `https://example.com`' + (output.endsWith('.') ? '.' : '') +
      '\n[Hafa Code](https://code.shimizu-technology.com/)')
    for (const [part] of update.mock.calls) {
      if (part.includes('This prints: `http')) expect(part).toContain('This prints: `https://example.com`')
    }
  },
)

test.each(['https://example.com', 'www.example.com', 'ana@example.com', '[bad](/courses)', '[bad](https://example.com)'])(
  'omits a typed destination without discarding the answer: %s', async link => {
    model(['One.', ' ' + link.slice(0, 2), link.slice(2), ' Two. {{courses}}'])
    const update = vi.fn()
    const answer = await readReply(await ask('Example?', [], 'examples'), update)
    expect(answer).toBe('One. Two. [Compare courses](/courses)')
    for (const [part] of update.mock.calls) expect(part).not.toContain(link)
  },
)

test('a dropped Markdown link does not count as showing the signup tag', async () => {
  const start = 'word '.repeat(73)
  model([start, '[{{signup}}](/courses) Done.\n\n{{signup}}'])
  expect(await readReply(await ask('Updates?', [], 'dropped-link'), vi.fn())).toBe(start + 'Done.\n\n' + signup)
})

test('a tag followed by prose on the same line cannot displace the final action', async () => {
  const sentence = 'word '.repeat(74) + 'Done.'
  model([sentence, '\n\n{{login}} ', 'is only for existing students.', '\n\n{{sign', 'up}}'])
  expect(await readReply(await ask('Updates?', [], 'inline-link'), vi.fn())).toBe(sentence + '\n\n' + signup)
})

test.each(['stop', 'length'])('keeps a trailing action tag after the prose cutoff (finish %s)', async finish => {
  const sentence = 'word '.repeat(74) + 'Done.'
  model([sentence, '\n{{signup}}', '\nextra {{invalid}} words'], finish)
  expect(await readReply(await ask(), vi.fn())).toBe(sentence + '\n' + signup)
})

test.each([
  [['\n\n{{login}}'], 'length', ''],
  [['\n\n{{login}} '], 'length', ''],
  [['\n\n{{login}}'], 'stop', '\n\n' + login],
  [['\n{{login}}\n'], 'length', '\n' + login],
  [['\n{{login}}', '\n'], 'length', '\n' + login],
] as const)('a held tag at a token-limit cut is kept only if its line ended: %j (%s)', async (tail, finish, kept) => {
  const sentence = 'word '.repeat(74) + 'Done.'
  model([sentence, ...tail], finish)
  expect(await readReply(await ask('Sign in?', [], 'held-tag'), vi.fn())).toBe(sentence + kept)
})

test.each([
  ['Done. You can use {{login}} or call {{contact}} for help.\n\n{{signup}}', '\n\n' + signup],
  ['Done.\n```python\n# try {{editor}}\nprint(1)\n```\n{{signup}}', ''],
  ['Done.\n{{signup}} {{signup}}\n{{signup}}\n{{courses}}', '\n' + signup],
  ['{{signup}} Done.\n{{signup}}', ''],
])('after the cutoff, keeps at most one new action tag on its own line: %s', async (tail, kept) => {
  const start = 'word '.repeat(74)
  model([start + tail])
  const answer = await readReply(await ask(), vi.fn())
  const head = tail.startsWith('{{signup}}') ? start + signup + ' Done.' : start + 'Done.'
  expect(answer).toBe(head + kept)
})

test.each(['ana@example.com', '`ana@example.com`.', '"ana@example.com".'])(
  'keeps a printed address from the Python example as inline code: %s', async output => {
    const example = '```python\nemail = "ana@example.com"\nprint(email)\n```\nThis prints:'
    model([example, ' ' + output.slice(0, 4), output.slice(4), '\n{{editor}}'])
    const answer = await readReply(await ask('How do I print an email address?', [], 'printed-address'), vi.fn())
    expect(answer).toBe(example + ' `ana@example.com`' + (output.endsWith('.') ? '.' : '') +
      '\n[Hafa Code](https://code.shimizu-technology.com/)')
  },
)

test('an address that is not printed by the example is still omitted', async () => {
  model(['```python\nprint("hi")\n```\nWrite to', ' ana@example.com.', ' {{courses}}'])
  expect(await readReply(await ask('Contact?', [], 'examples'), vi.fn()))
    .toBe('```python\nprint("hi")\n```\nWrite to [Compare courses](/courses)')
})

test('a dropped address at the cutoff cannot let later words through', async () => {
  model(['word '.repeat(89), 'ana@example.com more words'])
  expect(await readReply(await ask('Example?', [], 'examples'), vi.fn())).toBe('word '.repeat(89).trimEnd())
})

test('the unsubscribe check requires both the email link and the published phone route', () => {
  const email = 'Use the unsubscribe link in our emails.'
  const phone = 'Call Leon at (671) 483-0219 to unsubscribe.'
  expect(score(39, email)).not.toEqual([])
  expect(score(39, phone)).not.toEqual([])
  expect(score(39, email + ' ' + phone)).toEqual([])
})

import { expect, test } from 'vitest'
import { courseAnswers, faqGroups } from '../data/faq'
import { COURSE_LAUNCH, pythonSignup } from '../lib/course-launch'
import { ADVANCED_COMPUTER, ADVANCED_NEEDS } from '../lib/facts'

test('the short computer line says the same computers as the full Advanced AI requirement', () => {
  const full = COURSE_LAUNCH['advanced-ai'].requirements
  // Exactly two kinds of computer, in one sentence. A third kind, or a new cut-off, has to be put in the short line too.
  const kinds = full.match(/^An Apple Silicon Mac \((M\d+) or newer, macOS \d+ or later\), or (a Windows laptop) with at least \d+ GB of memory that passes our 2-minute LM Studio check\. Intel Macs, tablets and Chromebooks can't do this course\./)
  expect(kinds, 'the full requirement changed: check ADVANCED_COMPUTER in lib/facts.ts, then this test').not.toBeNull()
  expect(ADVANCED_COMPUTER).toBe(`${kinds![2]} or an ${kinds![1]} or newer Mac`)
  expect(ADVANCED_NEEDS.say).toBe(`Needs ${ADVANCED_COMPUTER}.`)
  expect(ADVANCED_NEEDS.big.toLowerCase()).toBe(ADVANCED_COMPUTER.toLowerCase())
})

test('only Python has an opening date, and the shared FAQ makes no date promise', () => {
  const { answer } = courseAnswers.find(({ question }) => question === 'Can I take a course from outside Guam?')!
  expect(answer).toContain('Our courses are self-paced online.')
  expect(answer).not.toMatch(/20\d\d/)
  expect(COURSE_LAUNCH.python.openingDate).toBe('Saturday, February 6, 2027')
  for (const key of ['ai-for-everyone', 'advanced-ai'] as const) {
    expect(COURSE_LAUNCH[key]).toMatchObject({ openingDate: null, opening: 'Coming soon' })
  }
})

test('/faq stays short, and never repeats what a course page answers', () => {
  const questions = faqGroups.flatMap(({ items }) => items)
  expect(questions).toHaveLength(13)
  for (const { question } of courseAnswers) expect(questions.some((item) => item.question === question), question).toBe(false)
  for (const { answer } of questions) expect(answer).not.toContain(COURSE_LAUNCH['advanced-ai'].requirements)
  expect(questions.find(({ question }) => question === 'What did the March 2026 bootcamp cost?')!.answer).toMatch(/^\$7,500\./)
  expect(questions.some(({ answer }) => answer.includes('missed live sessions'))).toBe(true)
})

test('Python offers email updates until a checkout URL is supplied', () => {
  expect(pythonSignup(null)).toEqual({
    open: false,
    status: 'Sign-ups open Saturday, February 6. Get an email when they do.',
    enrollment: 'Python Fundamentals sign-ups open Saturday, February 6. Get an email when they do.',
    label: 'Get Python updates',
    href: '/courses?course=python#course-interest',
  })
  const checkout = 'https://checkout.example.invalid/python'
  expect(pythonSignup(checkout)).toEqual({
    open: true,
    status: 'Sign-ups are open. Start at your own pace.',
    enrollment: 'Python Fundamentals sign-ups are open. Start at your own pace.',
    label: 'Sign up for Python',
    href: checkout,
  })
})

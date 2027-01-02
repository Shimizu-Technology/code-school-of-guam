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

test('the answer about taking a course from outside Guam gets its year from the course dates', () => {
  const { answer } = courseAnswers.find(({ question }) => question === 'Can I take a course from outside Guam?')!
  const years = new Set(Object.values(COURSE_LAUNCH).map(({ openingDate }) => openingDate.slice(-4)))
  expect(years.size).toBe(1)
  expect(answer).toBe(`Yes, if you live in the United States or its territories, the Federated States of Micronesia, Palau or the Marshall Islands. The ${[...years][0]} courses are self-paced online. All opening dates are in Guam time. Once a course opens, you can choose when to start.`)
})

test('/faq stays short, and never repeats what a course page answers', () => {
  const questions = faqGroups.flatMap(({ items }) => items)
  expect(questions).toHaveLength(12)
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

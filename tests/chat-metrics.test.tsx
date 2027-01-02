import { expect, test } from 'vitest'
import { medianFirstMs } from '../scripts/chat-metrics'

test('first-word median excludes silent failures but counts partial streams and successful JSON answers', () => {
  const failed = { status: 502, ms: 30_000, answer: '' }
  const stream = { status: 200, ms: 300, firstMs: 10, answer: 'Ready' }
  expect(medianFirstMs([stream, failed])).toBe(10)
  expect(medianFirstMs([failed, { ...failed, status: 200 }])).toBeNull()
  expect(medianFirstMs([{ ...failed, firstMs: 20 }, { status: 200, ms: 100, answer: 'Ready' }])).toBe(60)
})

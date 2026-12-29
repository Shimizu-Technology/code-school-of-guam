import { act } from '@testing-library/react'

/** Stands in for public/python/worker.js and answers when a test tells it to. */
export class MockWorker {
  static all: MockWorker[] = []
  sent: { id: number; code: string; use: string[] }[] = []
  gone = false
  onmessage: ((event: { data: unknown }) => void) | null = null
  onerror: (() => void) | null = null
  constructor(public url: string) { MockWorker.all.push(this) }
  postMessage(message: { id: number; code: string; use: string[] }) { this.sent.push(message) }
  terminate() { this.gone = true }
  say(data: object) { act(() => this.onmessage!({ data: { id: this.sent.at(-1)!.id, ...data } })) }
  /** Python has loaded and the program is running. */
  begin() { this.say({ started: true }) }
  answer(text: string, more: object = {}) { this.begin(); this.say({ ok: true, text, ...more }) }
}

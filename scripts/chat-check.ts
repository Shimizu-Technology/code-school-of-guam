// Opt-in only. Never load dotenv or persist credentials. Use one output directory
// for the entire comparison, including reruns. Run just one process at a time.
import { appendFileSync, existsSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs'
import { join } from 'node:path'
import { models } from '../lib/chat-models'
import { prompt } from '../lib/chat-prompt'
import { openChat, type ChatMessage } from '../lib/openrouter'
import { median, medianFirstMs } from './chat-metrics'
import { checks, copyIssues, questions, score } from './chat-questions'

type Candidate = keyof typeof models
type Row = {
  index: number, message: string, answer: string, ms: number, firstMs?: number,
  usage?: { cost?: number, prompt_tokens: number, completion_tokens: number }, status: number,
}

function rows(path: string): Row[] {
  return readFileSync(path, 'utf8').trim().split('\n').filter(Boolean).map(line => JSON.parse(line))
}

function report(path: string) {
  const data = rows(path)
  let passed = 0
  let copyFailures = 0
  for (const { index: savedIndex, message, answer, status } of data) {
    // The chooser spot check used index 40 before the two Python cases were added.
    const index = savedIndex === 40 && message === checks[questions.length].message ? questions.length : savedIndex
    if (message !== checks[index].message) throw Error('Question mismatch')
    const misses = score(index, answer)
    if (copyIssues(answer).length) copyFailures++
    if (status === 200 && answer && !misses.length) passed++
    else console.log(index + 1, status, misses)
  }
  const costs = data.map(row => row.usage?.cost)
  const reported = costs.filter((c): c is number => typeof c === 'number')
  const cost = reported.reduce((sum, c) => sum + c, 0)
  const times = data.map(row => row.ms)
  console.log(path, {
    passed, copyFailures, attempts: data.length, medianMs: median(times), slowestMs: times.length ? Math.max(...times) : null,
    medianFirstMs: medianFirstMs(data),
    billedTurns: reported.length, cost: reported.length ? cost : null,
    per1000: reported.length ? 1000 * cost / reported.length : null,
  })
}

function getKey(path?: string) {
  if (!path) return process.env.OPENROUTER_API_KEY
  const keyLine = readFileSync(path, 'utf8').split(/\r?\n/).find(line => /^\s*(?:export\s+)?OPENROUTER_API_KEY\s*=/.test(line))
  return keyLine?.split('=').slice(1).join('=').trim().replace(/^["']|["']$/g, '')
}

async function price(name: Candidate, turns: number) {
  const { id, host } = models[name]
  const response = await fetch(`https://openrouter.ai/api/v1/models/${id}/endpoints`)
  const endpoints = (await response.json()).data.endpoints
  const pricing = endpoints.find((e: { tag: string }) => e.tag === host)?.pricing
  const input = Number(pricing?.prompt), output = Number(pricing?.completion)
  if (!(input > 0 && input <= 0.0000002 && output > 0 && output <= 0.000001)) throw Error('Review pricing first')
  console.log(id, host, 'USD/M tokens', input * 1e6, output * 1e6,
    `estimated USD for ${turns} turns at 3000 in / 180 out`, turns * (3000 * input + 180 * output))
}

async function main() {
  const [, , command, directory, selection, keyPath] = process.argv
  if (command === 'report') return report(directory)
  const names = (selection === 'all' ? Object.keys(models) : selection.split(',')) as Candidate[]
  if (new Set(names).size !== names.length || !names.every(name => Object.hasOwn(models, name)) || questions.length !== 42) throw Error('Select all, haiku, luna or flash')
  const full = [...questions.keys()]
  const runs = {
    estimate: full, run: full, verify: full,
    spot: [questions.length, 2],
    address: [questions.length + 1],
    signup: [2, 10, 4, 2], // Repeat Q3 on turn four after earlier links.
    affected: [40, 41, 7, 24, 39], // Python examples, phone requirements and unsubscribe.
  }
  if (!Object.hasOwn(runs, command)) throw Error('Unknown check')
  if (command !== 'estimate' && command !== 'run' && names.length !== 1) throw Error('Choose one model')
  const indices = runs[command as keyof typeof runs]
  for (const name of names) await price(name, indices.length)
  if (command === 'estimate') return
  if (!directory) throw Error('Output directory required')
  const key = getKey(keyPath)
  if (!key) throw Error('Missing key')
  mkdirSync(directory, { recursive: true, mode: 0o700 })
  const ledger = join(directory, 'spend.jsonl')
  const entries = existsSync(ledger) ? readFileSync(ledger, 'utf8').trim().split('\n').filter(Boolean).map(line => JSON.parse(line)) : []
  // Older ledgers recorded only the spot flag.
  let calls = entries.filter(e => e.call && (e.mode ?? (e.spot ? 'spot' : 'run')) === command).length
  const callLimit = command === 'run' ? 200 : indices.length
  // Reserve $0.50 for the legacy public baseline (no billing data). Debit
  // $0.005 before every call, refund only after OpenRouter reports usage.
  let spent = 0.50 + entries.reduce((sum, entry) => sum + entry.debit, 0)
  function debit(amount: number, call: boolean) {
    appendFileSync(ledger, JSON.stringify({ debit: amount, call, mode: command }) + '\n', { mode: 0o600 })
    spent += amount
  }
  const stamp = Date.now()
  async function compare(name: Candidate) {
    const output = join(directory, `${stamp}-${name}.jsonl`)
    writeFileSync(output, '', { flag: 'wx', mode: 0o600 })
    let history: ChatMessage[] = []
    for (const index of indices) {
      const { message, followUp } = checks[index]
      if (!followUp && command !== 'signup') history = []
      if (calls >= callLimit || spent + 0.005 > 2 || Buffer.byteLength(prompt + JSON.stringify(history) + message) > 14000) {
        throw Error('Budget or input limit')
      }
      calls++
      debit(0.005, true)
      const row: Row = { index, message, answer: '', ms: 0, status: 200 }
      const start = performance.now()
      try {
        const stream = await openChat(message, history, new AbortController().signal, models[name], key, usage => { row.usage = usage })
        for await (const word of stream) {
          row.firstMs ??= Math.round(performance.now() - start)
          row.answer += word
        }
        history.push({ role: 'user', content: message }, { role: 'assistant', content: row.answer })
      } catch (error) {
        row.status = Number((error as { status?: number }).status) || 502
      }
      row.ms = Math.round(performance.now() - start)
      appendFileSync(output, JSON.stringify(row) + '\n')
      const cost = row.usage?.cost
      if (typeof cost === 'number' && cost >= 0) debit(cost - 0.005, false)
      console.log(name, index + 1, row.status, row.ms, cost ?? 'reserved')
      if (command === 'signup' && row.status !== 200) break
      if (row.status === 401 || row.status === 402 || row.status === 429 || (row.status !== 200 && index === indices[0])) break
    }
    report(output)
  }
  // At most two concurrent requests. Keep follow-ups ordered within a model.
  for (let i = 0; i < names.length; i += 2) await Promise.all(names.slice(i, i + 2).map(compare))
  console.log('Calls and budget used including reserves', calls, spent)
}

main().catch(() => { console.error('Comparison stopped. Check arguments, provider availability and budget.'); process.exitCode = 1 })

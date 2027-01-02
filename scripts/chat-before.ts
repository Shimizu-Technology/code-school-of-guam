// One authorized baseline only. Refuse to overwrite an existing capture. Never retry, even on timeout.
import { appendFileSync, writeFileSync } from 'node:fs'
import { setTimeout as pause } from 'node:timers/promises'
import { questions } from './chat-questions'

async function main() {
  const [, , flag, path] = process.argv
  if (flag !== '--authorized-baseline' || !path) throw Error('Requires explicit approval and a new output path')
  writeFileSync(path, '', { flag: 'wx', mode: 0o600 })
  let history: { role: string, content: string }[] = []
  for (const [index, { message, followUp }] of questions.entries()) {
    if (!followUp) history = []
    if (index) await pause(3500)
    const start = performance.now()
    let answer = ''
    let status = 0
    try {
      const response = await fetch('https://codeschoolofguam.com/api/chat', {
        method: 'POST', redirect: 'error', signal: AbortSignal.timeout(60000),
        headers: { 'Content-Type': 'application/json', 'User-Agent': 'csg-chat-review' },
        body: JSON.stringify({ message, history }),
      })
      status = response.status
      if (response.ok) answer = (await response.json()).response ?? ''
    } catch { /* Count a failed attempt. Do not repeat it. */ }
    const ms = Math.round(performance.now() - start)
    appendFileSync(path, JSON.stringify({ index, message, answer, status, ms }) + '\n')
    console.log(index + 1, status, ms)
    if (answer) history.push({ role: 'user', content: message }, { role: 'assistant', content: answer })
    if (status === 429 || (!answer && index >= 2 && !followUp && status === 0)) break
  }
}
void main()

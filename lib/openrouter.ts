import OpenAI from 'openai'
import { assistantModel, models } from './chat-models'
import { prompt } from './chat-prompt'
import { chatLinks } from './chat-links'

export type ChatMessage = { role: 'user' | 'assistant', content: string }
type Model = (typeof models)[keyof typeof models]
type Usage = { cost?: number, prompt_tokens: number, completion_tokens: number }

// Wait for a whole word before exposing it, so even a tag split over many
// events is expanded atomically. Never publish partial URLs or addresses.
function renderWord(word: string) {
  if (/@|https?:|www\.|\]\(/i.test(word)) throw Error('Unexpected link')
  const text = word.replace(/\{\{([a-z]+)\}\}/g, (_, tag: string) => {
    if (!Object.hasOwn(chatLinks, tag)) throw Error('Unknown link')
    const [label, href] = chatLinks[tag as keyof typeof chatLinks]
    return `[${label}](${href})`
  })
  if (text.includes('{{') || text.includes('}}')) throw Error('Incomplete tag')
  return text
}

async function* words(stream: AsyncIterable<OpenAI.Chat.Completions.ChatCompletionChunk>, onUsage?: (usage: Usage) => void) {
  let pending = ''
  let finish: string | null = null
  let count = 0
  let limited = false
  let invalid = false
  for await (const chunk of stream) {
    if (chunk.usage) onUsage?.(chunk.usage)
    const choice = chunk.choices[0]
    if (!choice) continue
    if (choice.finish_reason) finish = choice.finish_reason
    pending += choice.delta?.content ?? ''
    const parts = pending.split(/(?<=\S)(?=\s)/)
    pending = parts.pop() ?? ''
    for (const word of parts) {
      if (limited) continue
      try {
        yield renderWord(word)
      } catch {
        invalid = true
        limited = true
        continue
      }
      count++
      // Finish at a sentence boundary when possible. Keep draining for billing.
      if (count >= 75 && /[.!?]$/.test(word)) limited = true
      else if (count >= 90) {
        limited = true
        yield '…'
      }
    }
  }
  if (invalid || finish !== 'stop') throw Error('Incomplete response')
  if (!limited && pending.trim()) {
    yield renderWord(pending.trimEnd())
    count++
  }
  if (!count) throw Error('Empty response')
}

export async function openChat(
  message: string, history: ChatMessage[], signal: AbortSignal,
  model: Model = assistantModel, apiKey = process.env.OPENROUTER_API_KEY, onUsage?: (usage: Usage) => void,
) {
  if (!apiKey) throw Error('Assistant unavailable')
  const client = new OpenAI({
    apiKey, baseURL: 'https://openrouter.ai/api/v1', maxRetries: 0, logLevel: 'off',
    defaultHeaders: { 'HTTP-Referer': 'https://codeschoolofguam.com', 'X-Title': 'Code School of Guam Chatbot' },
  })
  const request = {
    model: model.id,
    provider: { only: [model.host], allow_fallbacks: false, data_collection: 'deny', zdr: true },
    messages: [{ role: 'system' as const, content: prompt }, ...history, { role: 'user' as const, content: message }],
    stream: true as const, stream_options: { include_usage: true },
    reasoning: { effort: 'low', exclude: true },
    max_tokens: 640,
  }
  const stream = await client.chat.completions.create(request, {
    signal: AbortSignal.any([signal, AbortSignal.timeout(30_000)]), fetchOptions: { cache: 'no-store' },
  })
  return words(stream, onUsage)
}

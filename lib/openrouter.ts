import OpenAI from 'openai'
import { assistantModel, models } from './chat-models'
import { prompt } from './chat-prompt'
import { chatLinks, restoreChatTags } from './chat-links'

export type ChatMessage = { role: 'user' | 'assistant', content: string }
type Model = (typeof models)[keyof typeof models]
type Usage = { cost?: number, prompt_tokens: number, completion_tokens: number }

// Wait for a whole word before exposing it, so even a tag split over many
// events is expanded atomically. Never publish partial URLs or addresses.
function renderWord(word: string, lastExample: string) {
  // A printed string may repeat a URL or address from the Python example.
  // Keep it literal, even when the model omits the Markdown code delimiters.
  const output = lastExample &&
    word.match(/^(\s*)[`'"]?(https?:\/\/[^\s`'"<>]+?|[\p{L}\p{N}._%+-]+@[\p{L}\p{N}.-]+?)[`'"]?([.,!?]?)$/iu)
  if (output) {
    const [, space, url, punctuation] = output
    if (lastExample.includes('"' + url + '"') || lastExample.includes("'" + url + "'")) {
      return space + '`' + url + '`' + punctuation
    }
  }

  // Omit typed destinations, not the surrounding answer. A standalone @
  // (including one in inline code) is useful prose in a Python lesson.
  if (/https?:|www\.|mailto:|tel:|[\p{L}\p{N}._%+-]@[\p{L}\p{N}-]|\]\(/iu.test(word)) return ''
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
  let emitted = false
  let fence = ''
  let example = ''
  let lastExample = ''
  let closed = false
  let candidate = ''
  const shown = new Set<string>()

  // Prose streams word by word. A fenced example is a single unit, even if a
  // comment ends in punctuation or the opening fence spans several events.
  function consume(word: string) {
    if (invalid || !word.trim()) return ''
    if (limited) {
      // Past the prose cutoff, keep one valid action tag on its own line, such
      // as a trailing {{signup}}, unless it was already shown. Drop the rest,
      // including anything after a fence opens.
      // Whitespace belongs to the next word, which tells us how the line ended.
      if (candidate) {
        const link = candidate
        candidate = ''
        if (word.includes('\n')) {
          closed = true
          return link
        }
      }
      const token = word.trimStart()
      if (/^`{3,}|^~{3,}/.test(token)) closed = true
      const tag = token.match(/^\{\{([a-z]+)\}\}$/)?.[1]
      if (fence || closed || !word.includes('\n') || !tag || !Object.hasOwn(chatLinks, tag) || shown.has(tag)) return ''
      candidate = renderWord(word, lastExample)
      return ''
    }
    let rendered: string
    const token = word.trimStart()
    const marker = token.match(/^`{3,}|^~{3,}/)?.[0]
    const startsLine = !count || word.includes('\n')
    count++
    if (fence || (startsLine && marker)) {
      if (count > 90) {
        // Dropping the example is only safe if there is still an answer.
        if (!emitted) {
          invalid = true
          return ''
        }
        limited = true
        return '…'
      }
      // Leave the entire fence literal, including URLs, decorators and braces.
      example += word
      if (!fence) {
        fence = marker!
        return ''
      }
      if (!startsLine || !token.startsWith(fence) || token !== marker) return ''
      fence = ''
      lastExample = example
      rendered = example
      example = ''
    } else {
      try {
        rendered = renderWord(word, lastExample)
        if (rendered) {
          for (const [, tag] of word.matchAll(/\{\{([a-z]+)\}\}/g)) shown.add(tag)
        }
      } catch {
        invalid = true
        return ''
      }
    }
    if (rendered && count >= 75 && /[.!?]$/.test(word)) limited = true
    else if (count >= 90) {
      limited = true
      // An ellipsis on the closing fence would invalidate the code block.
      if (!marker && rendered) rendered += '…'
    }
    return rendered
  }

  for await (const chunk of stream) {
    // Drain the stream for billing even after a local cutoff or invalid tag.
    if (chunk.usage) onUsage?.(chunk.usage)
    const choice = chunk.choices[0]
    if (!choice) continue
    if (choice.finish_reason) finish = choice.finish_reason
    pending += choice.delta?.content ?? ''
    const parts = pending.split(/(?<=\S)(?=\s)/)
    pending = parts.pop() ?? ''
    for (const word of parts) {
      const text = consume(word)
      if (text) {
        emitted = true
        yield text
      }
    }
  }
  if (finish !== 'stop' && !(limited && finish === 'length')) throw Error('Incomplete response')
  // A held tag counts only if its line ended: a newline followed it, or the model stopped on its own.
  const endedLine = /\n\s*$/.test(pending)
  const last = consume(pending.trimEnd())
  if (invalid || (fence && !limited) || !count) throw Error('Invalid response')
  if (last) yield last
  else if (candidate && (finish === 'stop' || endedLine)) yield candidate
  else if (!emitted) yield 'I couldn’t verify that link.'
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
    messages: [
      { role: 'system' as const, content: prompt },
      ...history.map(turn => turn.role === 'assistant'
        ? { ...turn, content: restoreChatTags(turn.content) }
        : turn),
      { role: 'user' as const, content: message },
    ],
    stream: true as const, stream_options: { include_usage: true },
    reasoning: { effort: 'low', exclude: true },
    max_tokens: 640,
  }
  const stream = await client.chat.completions.create(request, {
    signal: AbortSignal.any([signal, AbortSignal.timeout(30_000)]), fetchOptions: { cache: 'no-store' },
  })
  return words(stream, onUsage)
}

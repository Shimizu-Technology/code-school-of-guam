// Network chunks may split a UTF-8 character or contain several events.
export async function readReply(response: Response, update: (text: string) => void) {
  if (!response.ok || !response.body) throw Error('Unavailable')
  const reader = response.body.pipeThrough(new TextDecoderStream()).getReader()
  let buffer = ''
  let answer = ''
  try {
    while (true) {
      const chunk = await reader.read()
      if (chunk.done) throw Error('Stream interrupted')
      buffer += chunk.value
      const lines = buffer.split('\n')
      buffer = lines.pop()!
      for (const line of lines) {
        const event = JSON.parse(line)
        if (event.done && answer.trim()) return answer
        if (typeof event.delta !== 'string') throw Error('Invalid response')
        answer += event.delta
        update(answer)
      }
    }
  } finally {
    await reader.cancel()
  }
}

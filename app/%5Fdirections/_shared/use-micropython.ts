"use client"

import { useCallback, useEffect, useRef, useState } from "react"

export interface Answer { code: string; ok: boolean; text: string; trails?: ArrayBuffer; error?: string }

/**
 * Real Python (MicroPython, about 230 KB) for programs that draw. Nothing loads until the
 * first `run`. While one run is in flight only the newest request is kept, so
 * dragging a slider never builds a queue.
 */
export function useMicroPython(use: readonly string[], onAnswer: (a: Answer) => void) {
  const [status, setStatus] = useState<"idle" | "loading" | "ready" | "failed">("idle")
  const worker = useRef<Worker | null>(null)
  const busy = useRef(false)
  const next = useRef<string | null>(null)
  const id = useRef(0)
  const sent = useRef("")
  const cb = useRef(onAnswer)
  useEffect(() => { cb.current = onAnswer }, [onAnswer])
  useEffect(() => () => { worker.current?.terminate(); worker.current = null }, [])

  const send = useCallback((code: string) => {
    busy.current = true
    id.current += 1
    sent.current = code
    worker.current?.postMessage({ id: id.current, code, use })
  }, [use])

  /** Loads Python early, quietly. Only a run says it is waiting. */
  const start = useCallback(() => {
    if (worker.current) return
    const w = new Worker("/directions/sky/worker.js", { type: "module" })
    const fail = () => {
      const asked = busy.current
      w.terminate()
      worker.current = null
      busy.current = false
      next.current = null
      if (asked) setStatus("failed")
    }
    w.onerror = fail
    w.onmessage = ({ data }) => {
      if (data.id !== id.current || data.up) return
      if (!data.ok && !data.loaded) return fail()
      busy.current = false
      setStatus("ready")
      cb.current({ ...data, code: sent.current })
      if (next.current !== null) { const code = next.current; next.current = null; send(code) }
    }
    worker.current = w
  }, [send])

  const run = useCallback((code: string) => {
    start()
    setStatus((s) => (s === "ready" ? s : "loading"))
    if (busy.current) next.current = code
    else send(code)
  }, [send, start])

  return { status, run, start }
}

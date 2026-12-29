"use client"

import { useCallback, useEffect, useRef, useState } from "react"

/** What a finished program printed, or drew. A program that didn't finish shows up in `status` instead. */
export interface Answer { code: string; text: string; trails?: ArrayBuffer }

/** `slow`: still loading after 10 seconds. The last four each need another press of Run. */
export type PythonStatus = "idle" | "loading" | "slow" | "ready" | "failed" | "late" | "stopped" | "broke"

/** Loading and running are timed apart, so a slow connection is never mistaken for a stuck program. */
export const RUN_LIMIT_MS = 5000
export const SLOW_MS = 10_000
export const LOAD_LIMIT_MS = 90_000

/** The same words under every program. Null when Python has nothing to report. */
export const PYTHON_SAYS: Record<PythonStatus, string | null> = {
  idle: null,
  ready: null,
  loading: "Starting Python. Only the first run waits.",
  slow: "Still loading Python. Only the first run waits.",
  failed: "Python didn’t load. Check your connection, then press Run again.",
  late: "Python took too long to load. Check your connection, then press Run again.",
  stopped: "Python didn’t finish in 5 seconds, so we stopped it. Press Run again.",
  broke: "Python stopped before the end. Press Run again.",
}

/** The same news in two short lines, for the small space beside a Run button on a phone. */
export const PYTHON_BRIEF: Record<PythonStatus, string[] | null> = {
  idle: null,
  ready: null,
  loading: ["Starting Python", "for the first time."],
  slow: ["Still loading Python,", "the first time only."],
  failed: ["Python didn’t load.", "Press Run again."],
  late: ["Python took too long to", "load. Press Run again."],
  stopped: ["Stopped after 5 seconds.", "Press Run again."],
  broke: ["Python stopped early.", "Press Run again."],
}

/**
 * Real Python (MicroPython, about 230 KB) for programs that draw. Nothing loads until the
 * first `run`. While one run is in flight only the newest request is kept, so
 * dragging a slider never builds a queue.
 */
export function useMicroPython(use: readonly string[], onAnswer: (a: Answer) => void) {
  const [status, setStatus] = useState<PythonStatus>("idle")
  const worker = useRef<Worker | null>(null)
  const busy = useRef(false)
  const next = useRef<string | null>(null)
  const id = useRef(0)
  const sent = useRef("")
  const timers = useRef<ReturnType<typeof setTimeout>[]>([])
  const cb = useRef(onAnswer)
  useEffect(() => { cb.current = onAnswer }, [onAnswer])

  /** Ends this Python and anything waiting on it. The next run starts a fresh one. */
  const drop = useCallback(() => {
    timers.current.forEach(clearTimeout)
    timers.current = []
    worker.current?.terminate()
    worker.current = null
    busy.current = false
    next.current = null
  }, [])
  useEffect(() => drop, [drop])

  const send = useCallback((code: string) => {
    busy.current = true
    id.current += 1
    sent.current = code
    timers.current.forEach(clearTimeout)
    timers.current = [
      setTimeout(() => setStatus((s) => (s === "loading" ? "slow" : s)), SLOW_MS),
      setTimeout(() => { drop(); setStatus("late") }, LOAD_LIMIT_MS),
    ]
    worker.current?.postMessage({ id: id.current, code, use })
  }, [drop, use])

  /** Loads Python early, quietly. Only a run says it is waiting. */
  const start = useCallback(() => {
    if (worker.current) return
    const w = new Worker("/python/worker.js", { type: "module" })
    w.onerror = () => {
      if (w !== worker.current) return
      const asked = busy.current
      drop()
      if (asked) setStatus("failed")
    }
    w.onmessage = ({ data }) => {
      if (w !== worker.current || data.up || data.id !== id.current) return
      timers.current.forEach(clearTimeout)
      timers.current = []
      if (data.started) {
        timers.current = [setTimeout(() => { drop(); setStatus("stopped") }, RUN_LIMIT_MS)]
        return
      }
      if (!data.ok) { drop(); return setStatus(data.loaded ? "broke" : "failed") }
      busy.current = false
      setStatus("ready")
      cb.current({ code: sent.current, text: data.text, trails: data.trails })
      if (next.current !== null) { const code = next.current; next.current = null; send(code) }
    }
    worker.current = w
  }, [drop, send])

  const run = useCallback((code: string) => {
    start()
    setStatus((s) => (s === "ready" || s === "slow" ? s : "loading"))
    if (busy.current) next.current = code
    else send(code)
  }, [send, start])

  return { status, waiting: status === "loading" || status === "slow", run, start }
}

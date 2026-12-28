"use client"

import { useCallback, useEffect, useRef, useState } from "react"

export type PyStatus = "idle" | "loading" | "running" | "done" | "error"
export interface PyResult { out: string; err: string; ok: boolean }

/**
 * Real Python in the visitor's browser, on the site's own worker
 * (public/workers/python-runner.js). The newest run wins; a loop that never
 * ends is stopped after five seconds.
 */
export function usePython(filename: string, initial: PyResult) {
  const [status, setStatus] = useState<PyStatus>("idle")
  const [result, setResult] = useState(initial)
  const [ran, setRan] = useState(false)
  const worker = useRef<Worker | null>(null)
  const ready = useRef(false)
  const run = useRef(0)
  const timer = useRef<ReturnType<typeof setTimeout> | null>(null)

  const stop = useCallback(() => {
    if (timer.current) clearTimeout(timer.current)
    worker.current?.terminate()
    worker.current = null
    ready.current = false
  }, [])
  useEffect(() => stop, [stop])

  const finish = useCallback((next: PyResult) => {
    if (timer.current) clearTimeout(timer.current)
    setResult(next)
    setRan(true)
    setStatus(next.ok ? "done" : "error")
  }, [])

  const ensure = useCallback(() => {
    if (worker.current) return worker.current
    const w = new Worker("/workers/python-runner.js")
    w.onmessage = ({ data }) => {
      if (data.type === "ready" || data.type === "started") ready.current = true
      if (data.id !== `r${run.current}`) return
      if (data.type === "started") {
        setStatus("running")
        timer.current = setTimeout(() => { stop(); finish({ out: "", err: "Stopped after 5 seconds. Is there a loop that never ends?", ok: false }) }, 5000)
      } else if (data.type === "result") {
        finish({ out: (data.stdout ?? "").trimEnd(), err: (data.stderr ?? "").trim(), ok: data.exitCode === 0 })
      } else if (data.type === "output_limit" || data.type === "error") {
        stop()
        finish({ out: data.stdout ?? "", err: data.message ?? "Python didn’t load.", ok: false })
      }
    }
    w.onerror = () => { stop(); finish({ out: "", err: "Python didn’t load. Check your connection and try again.", ok: false }) }
    worker.current = w
    return w
  }, [finish, stop])

  const warm = useCallback(() => {
    const c = (navigator as Navigator & { connection?: { saveData?: boolean } }).connection
    if (!worker.current && !c?.saveData) ensure().postMessage({ id: "warm", type: "warmup" })
  }, [ensure])

  const execute = useCallback((code: string) => {
    run.current += 1
    setStatus(ready.current ? "running" : "loading")
    ensure().postMessage({ id: `r${run.current}`, type: "run", code, filename })
  }, [ensure, filename])

  return { status, result, ran, execute, warm }
}

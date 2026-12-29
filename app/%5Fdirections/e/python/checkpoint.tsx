"use client"

import { useCallback, useState } from "react"
import { useMicroPython, type Answer } from "../../_shared/use-micropython"

const NONE = [] as const
const program = (spent: number) => `budget = 120
spent = ${spent}

if spent <= budget:
    print("Under budget")
else:
    print("Over budget")
`

/** The course's first program. The visitor's job: change one number until Python says the other thing. */
export function Checkpoint() {
  const [text, setText] = useState("118")
  const [sent, setSent] = useState(118)
  const [out, setOut] = useState("Under budget")
  const [ran, setRan] = useState(false)
  const answer = useCallback((a: Answer) => {
    setOut(a.ok ? a.text.trim() : a.error?.trim().split("\n").at(-1) ?? "Error")
    setRan(true)
  }, [])
  const { status, run, start } = useMicroPython(NONE, answer)
  const why = status === "failed" ? "Python didn’t load. Check your connection, then press Run again."
    : status === "loading" ? "Starting Python. Only the first run waits."
    : !ran ? "Can you make it say Over budget? Change 118, then press Run."
    : out === "Over budget" ? `You did it. ${sent} is more than 120, so Python skipped to else.`
    : sent === 120 ? "So close. 120 is exactly the budget, and <= means “less than or equal to”."
    : `${sent} is less than 120, so it’s still under. Try a bigger number.`
  return (
    <form className="e-check" onSubmit={(e) => { e.preventDefault(); const n = Number(text) || 0; setText(String(n)); setSent(n); run(program(n)) }}>
      <div className="e-lines">
        <p>budget = 120</p>
        <p><label htmlFor="e-spent">spent =</label> <input id="e-spent" inputMode="numeric" autoComplete="off" maxLength={5} value={text} style={{ width: `${Math.max(2, text.length) + 1}ch` }} onFocus={(e) => { start(); e.target.select() }} onChange={(e) => setText(e.target.value.replace(/\D/g, ""))} /></p>
        <p>&nbsp;</p>
        <p>if spent &lt;= budget:</p>
        <p>{"    "}print(&quot;Under budget&quot;)</p>
        <p>else:</p>
        <p>{"    "}print(&quot;Over budget&quot;)</p>
      </div>
      <div className="e-run">
        <button type="submit" className="e-btn">Run</button>
        <output data-done={(ran && out === "Over budget") || undefined}>{out}</output>
        <p aria-live="polite">{why}</p>
      </div>
    </form>
  )
}

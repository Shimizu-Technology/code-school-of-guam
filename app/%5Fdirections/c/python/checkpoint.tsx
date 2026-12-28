"use client"

import { useState } from "react"
import { usePython } from "../../_shared/use-python"

const program = (spent: string) => `budget = 120
spent = ${spent || "0"}

if spent <= budget:
    print("Under budget")
else:
    print("Over budget")`

/** One checkpoint, the kind each part of the course ends on. Python decides; the page explains. */
export function Checkpoint() {
  const [spent, setSpent] = useState("118")
  const [sent, setSent] = useState("118")
  const { status, result, ran, execute, warm } = usePython("budget.py", { out: "Under budget", err: "", ok: true })
  const loading = status === "loading"
  const n = Number(sent)
  const good = ran && result.out === "Over budget"
  const why = loading
    ? "Starting Python. Only the first run waits."
    : !result.ok
      ? `Python says: ${result.err.split("\n").at(-1)}`
      : good
        ? `You got it! ${n} is more than 120, so Python skipped to else.`
        : !ran
          ? "118 is less than 120, so Python ran the first print. Change spent until it runs the other one."
          : n === 120
            ? "So close. 120 is exactly the budget, and <= means “less than or equal to”, so it still counts as under."
            : `Still under. ${n} is less than 120, so Python ran the first print again. Try a bigger number.`
  return (
    <form className="c-try" onPointerDown={warm} onFocus={warm} onSubmit={(e) => { e.preventDefault(); setSent(spent || "0"); execute(program(spent)) }}>
      <div className="c-check">
        <div className="c-lines">
          <p>budget = 120</p>
          <p className="c-edit"><label htmlFor="c-spent">spent =</label><input id="c-spent" inputMode="numeric" autoComplete="off" maxLength={5} value={spent} onFocus={(e) => e.target.select()} onChange={(e) => setSpent(e.target.value.replace(/\D/g, "").replace(/^0+(?=\d)/, ""))} /></p>
          <p>{" "}</p>
          <p><i>if</i> spent &lt;= budget:</p>
          <p>{"    "}<i>print</i>(<b>&quot;Under budget&quot;</b>)</p>
          <p><i>else</i>:</p>
          <p>{"    "}<i>print</i>(<b>&quot;Over budget&quot;</b>)</p>
        </div>
        <div className="c-out">
          <button type="submit" className="c-btn" disabled={status === "running" || loading}>Run</button>
          <output>{loading ? "…" : result.ok ? result.out : "Error"}</output>
        </div>
      </div>
      <p className="c-why" data-good={good} aria-live="polite">{why}</p>
    </form>
  )
}

"use client"

import { useState } from "react"
import { usePython } from "../../_shared/use-python"
import { Field } from "../field"

/** The course's own project, small: total up a list and see what's left. */
export function Budget() {
  const [costs, setCosts] = useState(["61", "48", "9"])
  const { status, result, ran, execute, warm } = usePython("budget.py", { out: "Total: 118\nLeft: 2", err: "", ok: true })
  const loading = status === "loading"
  const over = result.out.includes("Left: -")
  const code = `costs = [${costs.map((c) => c || "0").join(", ")}]
total = sum(costs)
print("Total:", total)
print("Left:", 120 - total)`
  return (
    <form className="a-code" aria-label="A Python budget program you can change" onPointerDown={warm} onFocus={warm} onSubmit={(e) => { e.preventDefault(); execute(code) }}>
      <div className="a-lines">
        <p>costs = [{costs.map((c, i) => <span key={i}>{i ? ", " : ""}<Field label={`Cost ${i + 1}`} value={c} max={3} onChange={(v) => setCosts((p) => p.map((x, j) => (j === i ? v : x)))} /></span>)}]</p>
        <p>total = sum(costs)</p>
        <p><i>print</i>(<b>&quot;Total:&quot;</b>, total)</p>
        <p><i>print</i>(<b>&quot;Left:&quot;</b>, 120 - total)</p>
      </div>
      <div className="a-run">
        <button type="submit" className="a-btn" disabled={status === "running" || loading}>Run</button>
        <output key={result.out + ran} data-fresh={ran || undefined}>{result.ok ? result.out : result.err.split("\n").at(-1)}</output>
      </div>
      <div className="a-coach">
        <p aria-live="polite">{loading ? "Starting Python. Only the first run waits." : over ? "Over budget. In the course, you teach it to warn you." : ran ? "Python added up your list and took it from 120." : "Three costs and a $120 budget. Put in your own."}</p>
      </div>
    </form>
  )
}

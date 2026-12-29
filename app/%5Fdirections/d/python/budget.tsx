"use client"

import { useCallback, useState } from "react"
import { useMicroPython, type Answer } from "../../_shared/use-micropython"

const USE = ["csg.py"] as const
const NAMES = ["Food", "Gas", "Supplies"]
const BUDGET = 120

const program = (costs: number[]) => `from csg import bar

budget = ${BUDGET}
costs = {${NAMES.map((n, i) => `"${n}": ${costs[i]}`).join(", ")}}

for name in costs:
    bar(name, costs[name])
print("left", budget - sum(costs.values()))
`

/** The course's project in small: Python reads a list of costs and draws where the money went. */
export function Budget() {
  const [text, setText] = useState(["61", "48", "9"])
  const [got, setGot] = useState({ bars: [61, 48, 9], left: 2, fresh: false })
  const answer = useCallback((a: Answer) => {
    if (!a.ok) return
    const rows = a.text.trim().split("\n").map((l) => l.split(" "))
    setGot({ bars: rows.filter((r) => r[0] === "bar").map((r) => Number(r[2])), left: Number(rows.at(-1)?.[1]), fresh: true })
  }, [])
  const { status, run, start } = useMicroPython(USE, answer)
  const change = (i: number, value: string) => {
    const next = text.map((t, j) => (j === i ? value : t))
    setText(next)
    run(program(next.map((t) => Number(t) || 0)))
  }
  const total = got.bars.reduce((a, b) => a + b, 0)
  const top = Math.max(BUDGET, total)
  const edge = (i: number) => got.bars.slice(0, i).reduce((a, b) => a + b, 0) / top
  return (
    <div className="d-budget">
      <div className="d-code" role="group" aria-label="A Python budget program you can change">
        <p>budget = <b>{BUDGET}</b></p>
        <p>costs = {"{"}</p>
        {NAMES.map((n, i) => (
          <p key={n}>{"    "}<b>&quot;{n}&quot;</b>: <input inputMode="numeric" autoComplete="off" aria-label={`${n}, in dollars`} value={text[i]} maxLength={3} style={{ width: `${Math.max(1, text[i].length) + 1.2}ch` }} onFocus={(e) => { start(); e.target.select() }} onChange={(e) => change(i, e.target.value.replace(/\D/g, ""))} onBlur={() => { if (!text[i]) change(i, "0") }} />,</p>
        ))}
        <p>{"}"}</p>
        <p><i>for</i> name <i>in</i> costs:</p>
        <p>{"    "}bar(name, costs[name])</p>
      </div>
      <figure className="d-chart">
        <p className="d-left" data-over={got.left < 0 || undefined}><b>${Math.abs(got.left)}</b> {got.left < 0 ? "over budget" : "left"}</p>
        <div className="d-bars" role="img" aria-label={`${NAMES.map((n, i) => `${n} ${got.bars[i]} dollars`).join(", ")}. ${got.left < 0 ? `${-got.left} dollars over` : `${got.left} dollars left of`} the ${BUDGET} dollar budget.`}>
          {NAMES.map((n, i) => (
            <div key={n} className="d-bar">
              <span>{n}</span>
              <div><i style={{ transform: `translateX(${edge(i) * 100}%) scaleX(${Math.max(0.002, got.bars[i] / top)})` }} data-i={i} /></div>
              <b>{got.bars[i]}</b>
            </div>
          ))}
          <div className="d-limit"><div style={{ transform: `translateX(${(BUDGET / top) * 100}%)` }}><span>${BUDGET}</span></div></div>
        </div>
        <figcaption>{status === "failed" ? "Python didn’t load. Check your connection, then change it again." : status === "loading" ? "Starting Python. Only the first change waits." : got.fresh ? (got.left < 0 ? "Over. In the course you teach it to warn you." : "Python read your list and drew it again.") : "Put in what you spent. Python redraws it."}</figcaption>
      </figure>
    </div>
  )
}

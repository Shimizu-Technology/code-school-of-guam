"use client"

import { useState } from "react"
import { usePython } from "../../_shared/use-python"

const program = (food: number) => `food = ${food}
transport = 48
supplies = 9

total = food + transport + supplies
print("Total:", total)
print("Left:", 120 - total)`

/** The budget program from the course, printing onto a receipt. */
export function Till() {
  const [food, setFood] = useState(61)
  const { status, result, ran, execute, warm } = usePython("budget.py", { out: "Total: 118\nLeft: 2", err: "", ok: true })
  const change = (n: number) => {
    const next = Math.max(6, Math.min(96, n))
    if (next === food) return
    setFood(next)
    execute(program(next))
  }
  const loading = status === "loading"
  const lines = (result.ok ? result.out : result.err).split("\n")
  const over = /Left: -/.test(result.out)
  return (
    <div className="b-till" role="group" aria-label="A Python program that adds up a budget of 120 dollars" onPointerEnter={warm} onPointerDown={warm} onFocus={warm}>
      <div className="b-lines">
        <p className="b-row">
          <span>food = </span>
          <span className="b-num">
            <button type="button" aria-label="Five dollars less" onClick={() => change(food - 5)}>−</button>
            <output aria-label="food">{food}</output>
            <button type="button" aria-label="Five dollars more" onClick={() => change(food + 5)}>+</button>
          </span>
        </p>
        <p>transport = 48</p>
        <p>supplies = 9</p>
        <p className="b-gap">total = food + transport + supplies</p>
        <p><i>print</i>(<b>&quot;Total:&quot;</b>, total)</p>
        <p><i>print</i>(<b>&quot;Left:&quot;</b>, 120 - total)</p>
      </div>
      <div className="b-slot" />
      <div className="b-roll" data-fresh={ran || undefined} aria-live="polite">
        <div key={result.out + String(ran)}>
          {lines.map((l) => <p key={l} data-low={/Left: -/.test(l)}>{l}</p>)}
          <small>{loading ? "Starting Python. Only the first run waits." : over ? "Over budget. Next, you’d teach it to warn you." : ran ? "Python added that up from your number." : "Spend five dollars more on food and see."}</small>
        </div>
      </div>
    </div>
  )
}

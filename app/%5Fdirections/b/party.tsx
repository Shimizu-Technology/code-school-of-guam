"use client"

import { useEffect, useRef, useState } from "react"
import { usePython } from "../_shared/use-python"
import { PlateDefs, Tables } from "./plates"

const EXTRA = 10
const program = (people: number, broken = false) => `people = ${people}
plates = people + ${EXTRA}

print("Plates:${broken ? "" : '"'}, plates)
if plates > 60:
    print("Set up another table.")`

const START = 40
const MIN = 5
const MAX = 80
const FIRST = { out: "Plates: 50", err: "", ok: true }

/** The first screen: a program with one number to change, and the party it works out. */
export function Party({ children }: { children: React.ReactNode }) {
  const [people, setPeople] = useState(START)
  const [laid, setLaid] = useState(START)
  const asked = useRef(START)
  const { status, result, ran, execute, warm } = usePython("party.py", FIRST)

  // The tables only ever show what Python worked out.
  useEffect(() => {
    if (ran && result.ok) setLaid(asked.current)
  }, [ran, result])

  const change = (n: number) => {
    const next = Math.max(MIN, Math.min(MAX, n))
    if (next === asked.current) return
    setPeople(next)
    asked.current = next
    execute(program(next))
  }

  const loading = status === "loading"
  const [first, second] = result.ok ? result.out.split("\n") : [result.err, ""]

  return (
    <>
      <PlateDefs />
      <div className="b-hero">
        <div className="b-say">{children}</div>
        <div className="b-code" role="group" aria-label="A Python program about a party" onPointerEnter={warm} onPointerDown={warm} onFocus={warm}>
          <div className="b-lines">
            <p className="b-row">
              <span>people = </span>
              <span className="b-num">
                <button type="button" aria-label="Five fewer people" disabled={people <= MIN} onClick={() => change(people - 5)}>−</button>
                <output aria-label="people">{people}</output>
                <button type="button" aria-label="Five more people" disabled={people >= MAX} onClick={() => change(people + 5)}>+</button>
              </span>
            </p>
            <p>plates = people + {EXTRA} <em># plates to go</em></p>
            <p className="b-gap"><i>print</i>(<b>&quot;Plates:&quot;</b>, plates)</p>
            <p>if plates &gt; 60:</p>
            <p>{"    "}<i>print</i>(<b>&quot;Set up another table.&quot;</b>)</p>
          </div>
          <div className="b-out" aria-live="polite" data-on={ran && !loading}>
            <strong>{loading ? "Starting Python…" : first}</strong>
            <span>{loading ? "Only the first run waits." : second || " "}</span>
            <small>{ran && !loading ? "You changed a program, and Python ran it. That’s coding." : "Tap + and Python runs the whole thing again."}</small>
          </div>
        </div>
      </div>
      <Tables people={laid} toGo={EXTRA} />
    </>
  )
}

/** Break it on purpose, read the real error, put it back. */
export function BreakIt() {
  const [broken, setBroken] = useState(false)
  const { status, result, ran, execute, warm } = usePython("party.py", FIRST)
  const busy = status === "loading" || status === "running"
  const flip = () => {
    execute(program(START, !broken))
    setBroken(!broken)
  }
  return (
    <div className="b-break" onPointerEnter={warm} onPointerDown={warm}>
      <p className="b-line"><i>print</i>(<b>&quot;Plates:{broken ? <mark><span className="vh">missing quote mark</span></mark> : <>&quot;</>}</b>, plates)</p>
      <button type="button" className="b-btn" onClick={flip} disabled={busy}>{broken ? "Put it back" : "Take out a quote mark"}</button>
      <pre aria-live="polite" data-err={!result.ok}>{busy ? "Python is reading it…" : result.err || result.out}</pre>
      <p className="b-aside">{!busy && !result.ok ? "It says line 4, and the arrow points at the spot. That’s all an error is: a place to look." : ran && !busy ? "Fixed. That’s debugging, and you’ve done it once now." : "You can’t hurt anything here."}</p>
    </div>
  )
}

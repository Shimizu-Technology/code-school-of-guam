"use client"

import { useCallback, useRef, useState } from "react"
import { useMicroPython, type Answer } from "@/components/site/use-micropython"
import { Editor, Line, Py, RunButton } from "./editor"

const NONE = [] as const
const SIGNS = ["<", "<=", ">", "=="] as const
type Sign = (typeof SIGNS)[number]
const TRIES = [[118, "fits"], [120, "fits"], [131, "too much"]] as const

const program = (sign: Sign) => `budget = 120
for spent in [118, 120, 131]:
    if spent ${sign} budget:
        print("fits")
    else:
        print("too much")
`
const WHY: Record<Sign, string> = {
  "<": "120 isn’t less than 120, so Python went to else. That’s the bug. Try another sign.",
  "<=": "You fixed it. <= means “less than or equal to”, so exactly $120 fits now. You also checked it three ways.",
  ">": "Now it’s backwards. > means “more than”, so only $131 fits. Try another sign.",
  "==": "$120 fits now, but == means “exactly equal to”, so $118 is too much. Try another sign.",
}

/** The second try: one wrong sign, left in on purpose. Real Python checks all three amounts. */
export function Fix() {
  const [sign, setSign] = useState<Sign>("<")
  const [ran, setRan] = useState<{ sign: Sign; said: string[]; by: "saved" | "you" }>({ sign: "<", said: ["fits", "too much", "too much"], by: "saved" })
  const asked = useRef<Sign>("<")
  const answer = useCallback((a: Answer) => {
    if (a.ok) setRan({ sign: asked.current, said: a.text.trim().split("\n"), by: "you" })
  }, [])
  const { status, run, start } = useMicroPython(NONE, answer)
  const right = ran.said.every((s, i) => s === TRIES[i][1])
  const say = status === "failed" ? "Python didn’t load. Check your connection, then press Run again."
    : status === "loading" ? "Starting Python. Only the first run waits."
    : sign !== ran.sign ? "You changed line 3. These answers are from the old sign. Press Run."
    : ran.by === "saved" ? "Someone spent exactly $120. That should fit, but Python says it’s too much. Pick a new sign for line 3."
    : WHY[ran.sign]
  return (
    <form className="d-fix" onSubmit={(e) => { e.preventDefault(); asked.current = sign; run(program(sign)) }}>
      <Editor
        file="budget.py"
        label="A program with one bug"
        run={<RunButton busy={status === "loading"} />}
        bar={
          <div className="d-bar-run">
            <fieldset className="d-signs" onPointerDown={start}>
              <legend className="vh">The sign on line 3</legend>
              {SIGNS.map((s) => (
                <label key={s}><input type="radio" name="sign" value={s} checked={sign === s} onChange={() => setSign(s)} aria-label={{ "<": "less than", "<=": "less than or equal to", ">": "more than", "==": "exactly equal to" }[s]} /><span>{s}</span></label>
              ))}
            </fieldset>
          </div>
        }
      >
        <Line n={1}><Py>budget = 120</Py></Line>
        <Line n={2}><Py>for spent in [118, 120, 131]:</Py></Line>
        <Line n={3} on>{"    "}<span data-k="k">if</span> spent <b className="d-sign">{sign}</b> budget:</Line>
        <Line n={4}><Py>{'        print("fits")'}</Py></Line>
        <Line n={5}><Py>{"    else:"}</Py></Line>
        <Line n={6}><Py>{'        print("too much")'}</Py></Line>
      </Editor>
      <div className="d-result">
      <table className="d-check" data-old={sign !== ran.sign || undefined}>
        <thead><tr><th scope="col">Spent</th><th scope="col">Should say</th><th scope="col">Python says</th></tr></thead>
        <tbody>
          {TRIES.map(([spent, want], i) => (
            <tr key={spent} data-ok={ran.said[i] === want}>
              <th scope="row">${spent}</th><td>{want}</td>
              <td>{ran.said[i]}<svg viewBox="0 0 16 16" width="16" height="16" role="img" aria-label={ran.said[i] === want ? "Right" : "Wrong"}><path d={ran.said[i] === want ? "M2.5 8.5l3.5 3.5 7.5-8" : "M3.5 3.5l9 9m0-9l-9 9"} fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" /></svg></td>
            </tr>
          ))}
        </tbody>
      </table>
      <p className="d-say" aria-live="polite" data-done={(right && ran.by === "you" && sign === ran.sign) || undefined}>{say}</p>
      </div>
    </form>
  )
}

"use client"

import { useState } from "react"
import { usePython } from "../_shared/use-python"
import { Field } from "./field"

const convert = (f: string) => `f = ${f || "0"}
c = (f - 32) * 5 / 9
print(f, "°F is", round(c), "°C")`
const decide = (f: string, say: string) => `${convert(f)}

if f >= 85:
    print("${say}")
else:
    print("Not hot yet")`

/** Two steps of a first lesson: change a number, then write a line of your own. */
export function FirstLesson() {
  const [f, setF] = useState("88")
  const [say, setSay] = useState("Shave ice time")
  const [step, setStep] = useState(1)
  const [done, setDone] = useState(0)
  const { status, result, execute, warm } = usePython("weather.py", { out: "88 °F is 31 °C", err: "", ok: true })
  const loading = status === "loading"
  const cool = step === 2 && result.ok && result.out.endsWith("Not hot yet")

  const run = () => { setDone(step); execute(step === 1 ? convert(f) : decide(f, say)) }
  const settled = done === step && !loading && status !== "running"
  const coach = loading
    ? "Starting Python. Only the first run waits."
    : !result.ok
      ? "Python couldn’t run that. Check what you changed and try again."
      : step === 1
        ? settled ? "You changed a program and ran it. That’s coding." : "Say it’s 88 degrees in Hagåtña. Change the 88, then run it."
        : !settled
          ? "Now it can decide. Write what it should say on a hot day."
          : cool ? `${f || 0} is under 85, so Python used the last line. Try a hotter number.` : "It checked the heat and picked your words."

  return (
    <form className="a-code" aria-label="A small Python program you can change" onPointerDown={warm} onFocus={warm} onSubmit={(e) => { e.preventDefault(); run() }}>
      <div className="a-lines">
        <p>f = <Field label="Temperature in Fahrenheit" value={f} onChange={setF} max={3} /></p>
        <p>c = (f - 32) * 5 / 9</p>
        <p><i>print</i>(f, <b>&quot;°F is&quot;</b>, round(c), <b>&quot;°C&quot;</b>)</p>
        {step === 2 ? (
          <div className="a-new">
            <p><i>if</i> f &gt;= 85:</p>
            <p>{"  "}<i>print</i>(<b>&quot;</b><Field label="What it says on a hot day" value={say} onChange={setSay} max={16} text /><b>&quot;</b>)</p>
            <p><i>else</i>:</p>
            <p>{"  "}<i>print</i>(<b>&quot;Not hot yet&quot;</b>)</p>
          </div>
        ) : null}
      </div>
      <div className="a-run">
        <button type="submit" className="a-btn" disabled={status === "running" || loading}>Run</button>
        <output data-fresh={settled || undefined} key={result.out + settled}>{result.ok ? result.out : result.err.split("\n").at(-1)}</output>
      </div>
      <div className="a-coach">
        <p aria-live="polite">{coach}</p>
        {settled && result.ok && step === 1 ? <button type="button" onClick={() => setStep(2)}>Next: let it decide</button> : null}
        {settled && result.ok && step === 2 && !cool ? <a href="#courses">See where this goes</a> : null}
      </div>
    </form>
  )
}

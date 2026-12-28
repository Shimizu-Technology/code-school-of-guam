"use client"

import { useState } from "react"
import { usePython } from "../_shared/use-python"
import { monthText, Sheet, type Note } from "./sheet"

export interface OpenDay { year: number; month: number; day: number; say: string }

const program = (year: string, month: string) => `import calendar
calendar.setfirstweekday(6)
year = ${year}
month = ${month}
print(calendar.month(year, month))`

/** Five lines of real Python that print the wall calendar beside them. */
export function Printer({ opens, children }: { opens: readonly OpenDay[]; children: React.ReactNode }) {
  const home = opens[0]
  const [year, setYear] = useState(String(home.year))
  const [month, setMonth] = useState(String(home.month))
  const { status, result, ran, execute, warm } = usePython("calendar_page.py", { out: monthText(home.year, home.month), err: "", ok: true })
  const loading = status === "loading"
  const [shown, setShown] = useState({ year: home.year, month: home.month })

  const run = (y = year, m = month) => {
    setShown({ year: Number(y), month: Number(m) })
    execute(program(y || "0", m || "0"))
  }
  const back = () => { setYear(String(home.year)); setMonth(String(home.month)); run(String(home.year), String(home.month)) }
  const mine = result.ok && ran && !loading && !opens.some((o) => o.year === shown.year && o.month === shown.month)
  const notes: Note[] = opens.filter((o) => result.ok && result.out.includes(`${home.year}`) && o.year === shown.year && o.month === shown.month)
  const last = (result.err.split("\n").at(-1) ?? "").trim()

  return (
    <div className="c-hero">
      <div className="c-say">{children}</div>
      <form className="c-code" aria-label="A Python program that prints a calendar page" onPointerDown={warm} onFocus={warm} onSubmit={(e) => { e.preventDefault(); run() }}>
        <div className="c-lines">
          <p><i>import</i> calendar</p>
          <p>calendar.setfirstweekday(6)</p>
          <p className="c-edit"><label htmlFor="c-year">year =</label><input id="c-year" inputMode="numeric" autoComplete="off" maxLength={4} value={year} onFocus={(e) => e.target.select()} onChange={(e) => setYear(e.target.value.replace(/\D/g, ""))} /></p>
          <p className="c-edit"><label htmlFor="c-month">month =</label><input id="c-month" inputMode="numeric" autoComplete="off" maxLength={2} value={month} onFocus={(e) => e.target.select()} onChange={(e) => setMonth(e.target.value.replace(/\D/g, ""))} /></p>
          <p><i>print</i>(calendar.month(year, month))</p>
        </div>
        <div className="c-run">
          <button type="submit" className="c-btn" disabled={status === "running" || loading}>Run</button>
          <p aria-live="polite">{loading ? "Starting Python. Only the first run waits." : !result.ok ? shown.month < 1 || shown.month > 12 ? `There’s no month ${shown.month}, so Python stopped: ${last}` : `Python says: ${last}` : mine ? "Your month, printed by a program you changed." : "Put in the year and month you were born."}</p>
        </div>
      </form>
      <div className="c-wall">
        <div className="c-hang" key={`${result.ok ? result.out : "err"}`} data-turn={ran || undefined}>
          <Sheet text={result.ok ? result.out : monthText(home.year, home.month)} notes={notes} foot={notes.length ? "Circled: a course opens." : mine ? "This page is yours." : undefined} />
        </div>
        <button type="button" className="c-back" onClick={back} data-on={mine} tabIndex={mine ? 0 : -1} aria-hidden={!mine}>Back to opening month</button>
      </div>
    </div>
  )
}

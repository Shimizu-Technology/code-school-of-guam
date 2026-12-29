"use client"

import { useCallback, useRef, useState } from "react"
import { Editor, Line, Py, RunButton } from "@/components/home/editor"
import { PYTHON_BRIEF, PYTHON_SAYS, useMicroPython, type Answer } from "@/components/site/use-micropython"
import { REPORT_FILE, REPORT_LINES, REPORT_PRINTS } from "@/lib/expense-report"
import { buildHafaCodePythonUrl } from "@/lib/hafa-code-link"

const NONE = [] as const
/** The four numbers someone can change, and the line of the program each one is on. */
const NUMBERS = [{ at: 1, name: "Food" }, { at: 2, name: "Transport" }, { at: 3, name: "Supplies" }, { at: 5, name: "budget" }] as const
const FIRST = NUMBERS.map(({ at }) => REPORT_LINES[at].match(/\d+/)![0])
/** The rest of the program folds away on a phone. */
const TOP = 6

const program = (values: string[]) =>
  REPORT_LINES.map((line, i) => { const n = NUMBERS.findIndex(({ at }) => at === i); return n < 0 ? line : line.replace(/\d+/, values[n]) }).join("\n")

/** The course's own project, cut down to 20 lines. Change a number, run it, and Python prints a new report. */
export function ReportTry() {
  const [values, setValues] = useState(FIRST)
  const [ran, setRan] = useState<{ code: string; said: string[]; times: number }>({ code: program(FIRST), said: [...REPORT_PRINTS], times: 0 })
  const [all, setAll] = useState(false)
  const beside = useRef<HTMLDivElement>(null)
  const opened = useRef(false)
  /** Whether Enter in a number asked for this run, and whether the answer on its way is for that run. */
  const entered = useRef(false)
  const follow = useRef(false)
  const code = program(values)
  const answer = useCallback((a: Answer) => {
    setRan((r) => ({ code: a.code, said: a.text.trim().split("\n"), times: r.times + 1 }))
    // The explanation names lines a phone keeps folded. They open under the ones on screen, so nothing above them moves.
    if (!opened.current) setAll(true)
    opened.current = true
    // On a phone the result is beside Run, so a tap on Run never moves the page, not even when Run is half under the header:
    // a quick second tap has to land on Run again. After Enter in a number, that row can be out of sight, so bring it back.
    const row = beside.current
    if (follow.current && row?.offsetParent && row.getBoundingClientRect().top < 64) row.scrollIntoView({ block: "start", behavior: "instant" })
  }, [])
  const { status, waiting, run, start } = useMicroPython(NONE, answer)
  const last = ran.said[ran.said.length - 1]
  const over = last.startsWith("Over")
  const old = code !== ran.code
  const say = PYTHON_SAYS[status]
    ?? (old ? "You changed the program. Press Run."
    : !ran.times ? "Can you make it go over budget? Change a number in the program, then press Run."
    : over ? "The total was over the budget, so Python skipped to else and ran lines 19 and 20."
    : "The total fit the budget, so Python ran lines 16 and 17 and skipped the rest.")
  const brief = PYTHON_BRIEF[status] ?? (old ? ["You changed it.", "Press Run."] : !ran.times ? ["Can you go over?", "Change a number."] : null)
  const line = (text: string, i: number) => {
    const n = NUMBERS.findIndex(({ at }) => at === i)
    // Which way the if went, shown on the code itself once you've run it
    const went = ran.times > 0 && !old && (over ? i === 18 || i === 19 : i === 15 || i === 16)
    if (n < 0) return <div key={i} className="t-line" data-went={went || undefined}><Line n={i + 1}><Py>{text}</Py></Line></div>
    const [before, after] = text.split(/\d+/)
    return (
      <Line key={i} n={i + 1} on>
        <label><span><Py>{before}</Py></span><input
          inputMode="numeric" autoComplete="off" enterKeyHint="go" maxLength={4} value={values[n]} aria-label={`${NUMBERS[n].name}, in dollars`}
          style={{ width: `${Math.max(2, values[n].length) + 1.2}ch` }}
          onFocus={(e) => { start(); e.target.select() }}
          onKeyDown={(e) => { entered.current = e.key === "Enter" }}
          onChange={(e) => setValues((v) => v.map((x, k) => (k === n ? e.target.value.replace(/\D/g, "").replace(/^0+(?=\d)/, "") : x)))}
          onBlur={() => setValues((v) => v.map((x, k) => (k === n ? x || "0" : x)))}
        />{after}</label>
      </Line>
    )
  }
  return (
    <form className="t-report" data-ph-mask="" onSubmit={(e) => {
      e.preventDefault()
      follow.current = entered.current
      entered.current = false
      const ready = values.map((v) => v || "0")
      setValues(ready)
      if (document.activeElement instanceof HTMLInputElement) document.activeElement.blur()
      run(program(ready))
    }}>
      <Editor file={REPORT_FILE} label="The expense report, 20 lines of Python. Four numbers can be changed." run={<>
        <div className="t-beside" ref={beside} data-over={over || undefined} style={{ ["--n" as string]: last.length }}>
          {brief ? <p aria-hidden="true">{brief.map((part) => <span key={part}>{part}</span>)}</p> : <a href="#report"><b>{last}</b><span>See the whole report</span></a>}
        </div>
        <RunButton busy={waiting} onPointerDown={start} />
      </>}>
        {REPORT_LINES.slice(0, TOP).map(line)}
        <div className="t-rest" data-open={all || undefined}>{REPORT_LINES.slice(TOP).map((text, i) => line(text, i + TOP))}</div>
        <button type="button" className="t-more" aria-expanded={all} onClick={() => setAll(!all)}>{all ? "Show less" : `Show the other ${REPORT_LINES.length - TOP} lines`}</button>
      </Editor>
      <div className="t-printed" id="report">
        <p className="t-label">What Python prints</p>
        <div key={ran.times} className="t-paper" data-new={ran.times || undefined} data-old={old || undefined} data-over={over || undefined}>
          {ran.said.slice(0, -1).map((text, i) => <p key={i} style={{ ["--i" as string]: i }}>{text}</p>)}
          <p className="t-big" style={{ ["--i" as string]: ran.said.length - 1, ["--n" as string]: last.length }}>{last}</p>
        </div>
        <p className="t-say" role="status"><span className="vh">{ran.times && !old && !PYTHON_SAYS[status] ? `${last}. ` : ""}</span>{say}</p>
        <a href={buildHafaCodePythonUrl(code, { title: "Expense report", filename: REPORT_FILE, starterKey: "csg-site-expense-report" })} target="_blank" rel="noopener noreferrer" className="d-link">Open in Hafa Code</a>
      </div>
    </form>
  )
}

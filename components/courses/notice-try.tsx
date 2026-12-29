"use client"

import { useRef, useState } from "react"

/** A made-up notice, in four parts, and an AI's plain version of each. We changed one fact on purpose. */
const PARTS = [
  { notice: "Please be advised that water service in your area will be interrupted on Tuesday, March 9,", ai: ["The water will be off on Tuesday, March 9."], same: "The day matches the notice. Keep looking." },
  { notice: "between the hours of 9:00 a.m. and 3:00 p.m., to facilitate scheduled repairs.", ai: ["It’s off from 9 a.m. to ", "1 p.m.", "3 p.m."], same: "" },
  { notice: "Customers are encouraged to store sufficient water in advance.", ai: ["Save some water before then."], same: "The notice says that too. Keep looking." },
  { notice: "Inquiries may be directed to 671\u2060-\u2060555\u2060-\u20600142.", ai: ["Questions? Call 671\u2060-\u2060555\u2060-\u20600142."], same: "Same number, digit for digit. Keep looking." },
] as const
const WRONG = 1

/** The course's first habit: put what the AI wrote next to where it came from. */
export function NoticeTry() {
  const [picked, setPicked] = useState<number | null>(null)
  const [caught, setCaught] = useState(false)
  const ask = useRef<HTMLHeadingElement>(null)
  const pick = (i: number) => {
    setPicked(i)
    if (i === WRONG) setCaught(true)
    // The answer is right above the lines, so it is on screen for any line a thumb can reach. Only a very short window needs a nudge.
    const box = ask.current?.nextElementSibling?.getBoundingClientRect()
    if (box && box.top < 64 && innerWidth < 960) ask.current!.scrollIntoView({ block: "start", behavior: "instant" })
  }
  const lit = picked ?? -1
  const say = caught && picked === WRONG ? "You caught it. The notice says 3 p.m. Trust the AI, and you’d expect water two hours too soon."
    : caught ? "You already found the wrong one: it said 1 p.m., and the notice says 3 p.m."
    : picked === null ? "Tap a line to check it against the notice." : PARTS[picked].same
  return (
    <div className="t-notice" data-caught={caught || undefined}>
      <div className="t-from">
        <p className="t-label">Sample notice</p>
        <blockquote>{PARTS.map(({ notice }, i) => <span key={i} data-lit={lit === i || undefined}>{notice}{" "}</span>)}</blockquote>
      </div>
      <div className="t-ai">
        <h2 ref={ask}>An AI put it in plain words. One line is wrong. Tap it.</h2>
        <p className="t-say" role="status">{say}</p>
        <ul>
          {PARTS.map(({ ai }, i) => (
            <li key={i}>
              <button type="button" aria-pressed={lit === i} data-bad={(caught && i === WRONG) || undefined} aria-label={caught && i === WRONG ? `AI said ${ai[1]} The notice says ${ai[2]}` : undefined} onClick={() => pick(i)}>
                {ai[0]}{ai.length > 1 ? caught ? <span className="t-both"><s>{ai[1]}</s> <ins>{ai[2]}</ins></span> : <span>{ai[1]}</span> : null}
              </button>
            </li>
          ))}
        </ul>
      </div>
    </div>
  )
}

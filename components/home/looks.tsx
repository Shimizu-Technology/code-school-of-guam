import { REPORT_PRINTS } from "@/lib/expense-report"
import { VENDORS, WRONG } from "@/lib/sample-quotes"
import { Once } from "./once"

/** Python: what the finished expense report prints. A phone shows the last two lines. */
function PythonLook() {
  return <p className="c-look c-look-py">{REPORT_PRINTS.map((line) => <span key={line}>{line} </span>)}</p>
}

/** AI for Everyone: a stiff notice, and the same thing in plain words. */
function EveryoneLook() {
  return (
    <div className="c-look c-look-ai">
      <div className="c-paper"><p className="c-tag">Sample notice</p><p className="c-notice">Pursuant to your agreement, a late charge of $12 shall be assessed on any balance remaining unpaid after March&nbsp;14.</p></div>
      <p className="c-plain">Pay by March&nbsp;14 or there’s a $12 late fee.</p>
    </div>
  )
}

/** Advanced AI: one of the course page's vendor quotes, and the price the AI got wrong. The wrong one is struck out when you reach it. */
function AdvancedLook() {
  const { name, days, quote, read } = VENDORS[WRONG]
  return (
    <Once className="c-look c-look-adv">
      <div className="c-paper">
        <p className="c-tag">Sample vendor quote</p>
        <p className="c-row c-more"><span>{name}</span> <span>{days}</span></p>
        <p className="c-row"><span>Their price</span> <b>{quote}</b></p>
        <p className="c-row c-read"><span>What AI read</span> <s>{read}</s></p>
      </div>
    </Once>
  )
}

export const LOOKS = { python: PythonLook, everyone: EveryoneLook, advanced: AdvancedLook } as const

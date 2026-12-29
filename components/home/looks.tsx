import { Once } from "./once"
import { REPORT_PRINTS } from "@/lib/expense-report"

/** Python: what the finished expense report prints. */
function PythonLook() {
  const all = [...REPORT_PRINTS], left = all.pop()
  return (
    <div className="c-look c-look-py">
      <p>{all.map((line) => <span key={line}>{line}</span>)}</p>
      <p className="c-big">{left}</p>
    </div>
  )
}

/** AI for Everyone: a stiff notice, and the same thing in plain words. */
function EveryoneLook() {
  return (
    <div className="c-look c-look-ai">
      <p className="c-notice"><span>Sample notice</span>Pursuant to your agreement, a late charge of $12 shall be assessed on any balance remaining unpaid after March&nbsp;14.</p>
      <p className="c-big">Pay by March&nbsp;14 or there’s a $12 late fee.</p>
    </div>
  )
}

/** Advanced AI: one price from the course page's vendor quotes, and the mistake getting caught. It plays once, when you reach it. */
function AdvancedLook() {
  return (
    <Once className="c-look c-look-adv">
      <p className="c-tag">Sample quote</p>
      <p className="c-read">AI read <s>$1,180</s></p>
      <p className="c-true">The quote says <b className="c-big">$1,810</b></p>
    </Once>
  )
}

export const LOOKS = { python: PythonLook, everyone: EveryoneLook, advanced: AdvancedLook } as const

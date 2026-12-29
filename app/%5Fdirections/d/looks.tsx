import { Py } from "./editor"
import { REPORT_LINES, REPORT_PRINTS } from "./report"

/** Python: the loop from the course's expense report, and what it really prints. */
function PythonLook() {
  return (
    <figure className="d-look d-look-py">
      <pre>{REPORT_LINES.slice(8, 11).map((line) => <code key={line}><Py>{line}</Py></code>)}</pre>
      <samp>{REPORT_PRINTS.slice(0, 3).join("\n")}</samp>
      <figcaption>Three lines from the report. They print every cost on your list.</figcaption>
    </figure>
  )
}

/** AI for Everyone: a rewrite, and the check that it kept the facts. The notice is made up. */
function EveryoneLook() {
  return (
    <figure className="d-look d-look-ai">
      <blockquote>Pursuant to your agreement, a late charge of <mark>$12</mark> shall be assessed on any balance remaining unpaid after <mark>March 14</mark>.</blockquote>
      <p>Pay by <mark>March 14</mark>. After that, there’s a <mark>$12</mark> late fee.</p>
      <figcaption>A made-up notice, rewritten. Did it keep the date and the amount? You check.</figcaption>
    </figure>
  )
}

const TICK = <svg viewBox="0 0 16 16" width="14" height="14" aria-hidden="true"><path d="M2.5 8.5l3.5 3.5 7.5-8" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" /></svg>

/** Advanced AI: the vendor quotes example from the course page, with made-up numbers. */
function AdvancedLook() {
  return (
    <figure className="d-look d-look-adv">
      <table>
        <thead><tr><th scope="col">Quote</th><th scope="col">Price</th><th scope="col">Delivery</th></tr></thead>
        <tbody>
          <tr><th scope="row">Vendor A</th><td>$1,240</td><td>5 days</td></tr>
          <tr data-flag=""><th scope="row">Vendor B</th><td><s>$1,180</s> $1,810</td><td>2 weeks</td></tr>
          <tr><th scope="row">Vendor C</th><td>$1,395</td><td>3 days</td></tr>
        </tbody>
      </table>
      <ol>
        <li>{TICK}AI fills in the table</li>
        <li>{TICK}A second AI flags Vendor B</li>
        <li>{TICK}You open the quote and fix it</li>
      </ol>
      <figcaption>Sample numbers.</figcaption>
    </figure>
  )
}

export const LOOKS = [PythonLook, EveryoneLook, AdvancedLook] as const

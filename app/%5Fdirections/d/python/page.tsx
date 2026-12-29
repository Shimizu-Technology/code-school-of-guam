import Link from "next/link"
import { PYTHON_AI_VOICE_DISCLOSURE } from "@/lib/python-offer"
import { Foot, Top } from "../../_shared/chrome"
import { python, pythonOpens as opens, PYTHON_PARTS } from "../../_shared/facts"
import { STAGES } from "../../_shared/stages"
import { Budget } from "./budget"

export default function DirectionDPython() {
  return (
    <>
      <Top home="/_directions/d" />
      <span id="content" tabIndex={-1} />
      <section className="d-wrap d-py">
        <div className="d-py-lead">
          <h1>Python Fundamentals</h1>
          <div>
            <p>For adults who have never coded. Start with one number. Finish with an expense report you built, tested and can explain.</p>
            <p className="d-quick">{python.price}, planned for {opens.month} {opens.day}, {opens.year}</p>
          </div>
        </div>
        <Budget />
        <dl className="d-facts">
          <div><dt>Price</dt><dd><b>{python.price}</b>one time, with a written review of your finished project</dd></div>
          <div><dt>Opens</dt><dd><b>{opens.month.slice(0, 3)} {opens.day}</b>{opens.weekday}, {opens.year}. Planned date, Guam time</dd></div>
          <div><dt>Videos</dt><dd><b>{PYTHON_PARTS}</b>short and captioned, 6 to 8 minutes each and 12 at most</dd></div>
          <div className="d-facts-go"><Link href={python.interestHref} className="d-btn">{python.updateLabel}</Link><p>Enrollment isn’t open yet. The list doesn’t hold a seat.</p></div>
        </dl>
      </section>
      <section className="d-wrap d-map">
        <h2>One program that grows with you</h2>
        <ol>
          {STAGES.map((s) => (
            <li key={s.title}>
              <div><h3>{s.title}</h3><p>{s.text}</p></div>
              <pre><code>{s.code}</code></pre>
              <pre className="d-out"><samp>{s.out}</samp></pre>
            </li>
          ))}
        </ol>
        <p className="d-voice">{PYTHON_AI_VOICE_DISCLOSURE}</p>
      </section>
      <Foot />
    </>
  )
}

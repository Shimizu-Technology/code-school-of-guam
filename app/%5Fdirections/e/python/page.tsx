import Link from "next/link"
import { PYTHON_AI_VOICE_DISCLOSURE } from "@/lib/python-offer"
import { Foot, Top } from "../../_shared/chrome"
import { python, pythonOpens as opens, PYTHON_PARTS } from "../../_shared/facts"
import { STAGES } from "../../_shared/stages"
import { Checkpoint } from "./checkpoint"

export default function DirectionEPython() {
  return (
    <>
      <Top home="/_directions/e" cursor="#9d2a2c" />
      <div className="e-wrap e-py">
        <aside>
          <h1>Python Fundamentals</h1>
          <p className="e-for-who">For adults who have never coded. You finish with an expense report you built, tested and can explain.</p>
          <dl>
            <div><dt>Price</dt><dd>{python.price}, one time</dd></div>
            <div><dt>Planned opening</dt><dd>{opens.weekday}, {opens.month} {opens.day}, {opens.year}</dd></div>
            <div><dt>Videos</dt><dd>{PYTHON_PARTS}, captioned, 6 to 8 minutes each and 12 at most</dd></div>
            <div><dt>From us</dt><dd>One written review of your finished project</dd></div>
          </dl>
          <Link href={python.interestHref} className="e-btn">{python.updateLabel}</Link>
          <p className="e-fine">Enrollment isn’t open yet. The list doesn’t hold a seat.</p>
        </aside>
        <div className="e-steps">
          <section>
            <h2>{STAGES[0].title}</h2>
            <p>{STAGES[0].text}</p>
            <Checkpoint />
          </section>
          {STAGES.slice(1).map((s) => (
            <section key={s.title}>
              <h2>{s.title}</h2>
              <p>{s.text}</p>
              <div className="e-pairs">
                <pre><code>{s.code}</code></pre>
                <pre className="e-out"><samp>{s.out}</samp></pre>
              </div>
            </section>
          ))}
          <p className="e-voice">{PYTHON_AI_VOICE_DISCLOSURE}</p>
        </div>
      </div>
      <Foot cursor="#9d2a2c" />
    </>
  )
}

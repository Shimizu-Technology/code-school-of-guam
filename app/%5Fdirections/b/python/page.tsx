import Link from "next/link"
import { PYTHON_AI_VOICE_DISCLOSURE } from "@/lib/python-offer"
import { Foot, Top } from "../../_shared/chrome"
import { python, pythonOpens } from "../../_shared/facts"
import { STAGES } from "../../_shared/stages"
import { Till } from "./till"

export default function DirectionBPython() {
  return (
    <>
      <Top home="/_directions/b" gear="#17614a" cursor="#cd410e" />
      <section className="b-py">
        <div>
          <h1>Build a program that watches your budget.</h1>
          <p>{python.title} is for adults who have never coded. You start with one number and finish with an expense report you built, tested and can explain.</p>
          <dl className="b-facts">
            <dt>Costs</dt><dd>{python.price} one time</dd>
            <dt>Opens</dt><dd>{pythonOpens.month} {pythonOpens.day}, {pythonOpens.year}</dd>
            <dt>You get</dt><dd>13 short videos and one written review</dd>
          </dl>
          <Link href={python.interestHref} className="b-btn">{python.updateLabel}</Link>
          <p>Planned date, Guam time. Enrollment isn’t open yet.</p>
        </div>
        <Till />
      </section>
      <section className="b-grow">
        <h2>It starts small and grows.</h2>
        <p>Each lesson is 6 to 8 minutes, 12 at most, with captions. You watch one idea, then try it in your browser. Nothing to install.</p>
        <ol className="b-paper">
          {STAGES.map((s) => (
            <li key={s.title}>
              <div><h3>{s.title}</h3><p>{s.text}</p></div>
              <pre aria-label={`Sample code: ${s.title}`}>{s.code}</pre>
              <pre aria-label="What it prints">{s.out}</pre>
            </li>
          ))}
        </ol>
        <p>{PYTHON_AI_VOICE_DISCLOSURE} The short course intro is in Leon’s real voice.</p>
      </section>
      <Foot gear="#ffd24a" cursor="#fff" />
    </>
  )
}

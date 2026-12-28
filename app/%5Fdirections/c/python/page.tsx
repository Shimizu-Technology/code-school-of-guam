import Link from "next/link"
import { PYTHON_AI_VOICE_DISCLOSURE } from "@/lib/python-offer"
import { Foot, Top } from "../../_shared/chrome"
import { python, pythonOpens as opens, PYTHON_PARTS } from "../../_shared/facts"
import { Pen } from "../sheet"
import { Checkpoint } from "./checkpoint"

export default function DirectionCPython() {
  return (
    <>
      <Top home="/_directions/c" gear="#15181d" cursor="#d8232a" />
      <section className="c-py">
        <div>
          <h1>{python.title}</h1>
          <p>For adults who have never coded. You’ll write real programs in your browser and finish with an expense report you built, tested and can explain.</p>
          <p className="c-cost"><b>{python.price}</b><span>one time, with one written review of your finished project</span></p>
          <Link href={python.interestHref} className="c-btn">{python.updateLabel}</Link>
        </div>
        <div className="c-wall">
          <div className="c-tear">
            <p>{opens.weekday}</p>
            <b>{opens.day}<Pen /></b>
            <p>{opens.month} {opens.year}</p>
            <em>Planned opening, Guam time</em>
          </div>
        </div>
      </section>

      <section className="c-night">
        <h2>One night looks like this.</h2>
        <ol>
          <li>
            <div>
              <h3>Watch one idea.</h3>
              <p>There are {PYTHON_PARTS} short videos, 6 to 8 minutes each and 12 at most, all with captions. Tonight’s is how a program makes a choice.</p>
            </div>
            <div className="c-shot"><pre>{`if this is true:\n    do this\nelse:\n    do that`}</pre><p>{PYTHON_AI_VOICE_DISCLOSURE}</p></div>
          </li>
          <li>
            <div>
              <h3>Try it.</h3>
              <p>This is a small sample of a checkpoint, running real Python. Make the program print <strong>Over budget</strong> by changing one number.</p>
            </div>
            <Checkpoint />
          </li>
          <li>
            <div>
              <h3>Say why it worked.</h3>
              <p>If you can explain it, you’ve got it. Then stop for the night, or keep going. You set the pace.</p>
            </div>
            <details className="c-ask">
              <summary>Why does 120 still print Under budget?</summary>
              <p>Because the line says <code>&lt;=</code>, less than or equal to. 120 is equal to the budget, so Python counts it as under. Take out the = and 120 would print Over budget.</p>
            </details>
          </li>
        </ol>
        <Link href={python.interestHref} className="c-btn">{python.updateLabel}</Link>
      </section>
      <Foot gear="#fff" cursor="#ffd9d2" />
    </>
  )
}

import Link from "next/link"
import { PYTHON_AI_VOICE_DISCLOSURE } from "@/lib/python-offer"
import { Foot, Top } from "../../_shared/chrome"
import { python, pythonOpens as opens, PYTHON_PARTS } from "../../_shared/facts"
import { Budget } from "./budget"
import { Stages } from "./stages"

export default function DirectionAPython() {
  return (
    <>
      <Top home="/_directions/a" gear="#9d2a2c" cursor="#17202b" />
      <section className="a-py">
        <div>
          <h1>Python <em>Fundamentals</em></h1>
          <p>For adults who have never coded. Start with one number. Finish with an expense report you built, tested and can explain.</p>
        </div>
        <Budget />
        <div className="a-offer">
          <p><b>{python.price}</b><span>one time, with a written review of your finished project</span></p>
          <p><b>{opens.month.slice(0, 3)} {opens.day}</b><span>{opens.weekday}, {opens.year}, planned opening, Guam time</span></p>
          <p><b>{PYTHON_PARTS}</b><span>short captioned videos, 6 to 8 minutes each and 12 at most</span></p>
          <Link href={python.interestHref} className="a-btn">{python.updateLabel}</Link>
        </div>
      </section>
      <section className="a-map">
        <h2>It starts with one question and grows.</h2>
        <Stages />
        <p className="a-voice">{PYTHON_AI_VOICE_DISCLOSURE}</p>
      </section>
      <Foot gear="#f2a7a2" cursor="#fff" />
    </>
  )
}

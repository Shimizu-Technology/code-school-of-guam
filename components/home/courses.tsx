import Link from "next/link"
import { COURSE_INTEREST_HREF, PYTHON_ENROLLMENT } from "@/lib/python-offer"
import { ADVANCED_NEEDS, COURSE_YEAR, COURSES } from "@/lib/facts"
import { LOOKS } from "./looks"

/** Three courses to tell apart at a glance: a name, who it's for, when and how much, a way in, then a sample. The course's page has the rest. */
export function Courses() {
  return (
    <div className="d-courses" id="courses">
      <div className="d-wrap">
        <p className="d-note"># courses</p>
        <h2>Three online courses for {COURSE_YEAR}</h2>
        <p className="c-open">{PYTHON_ENROLLMENT}</p>
      </div>
      <div className="d-lineup d-wrap">
        {COURSES.map(({ id, name, line, when, href, see }) => {
          const Look = LOOKS[id]
          return (
            <article key={id} className="c-course" data-course={id}>
              <i className="c-sky" aria-hidden="true" />
              <div className="c-words">
                <h3>{name}</h3>
                <p>{line}</p>
                <p className="c-when">{when}</p>
                {id === "advanced" ? <p className="c-needs">{ADVANCED_NEEDS.say} <Link href={ADVANCED_NEEDS.href}>{ADVANCED_NEEDS.check}</Link></p> : null}
                {/* its ::after covers the card, so the whole card is the target */}
                <Link href={href} className="c-in">{see}<span className="vh"> in {name}</span></Link>
              </div>
              <Look />
            </article>
          )
        })}
      </div>
      {/* #start is where the old Home asked people to join */}
      <div className="d-wrap c-join" id="start">
        <p>Join the list for updates; it doesn’t hold a seat.</p>
        <Link href={COURSE_INTEREST_HREF} className="d-btn">Join the course list</Link>
      </div>
    </div>
  )
}

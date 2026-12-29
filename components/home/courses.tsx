import Link from "next/link"
import { COURSE_INTEREST_HREF } from "@/lib/python-offer"
import { ADVANCED_NEEDS, COURSE_YEAR, COURSES } from "@/lib/facts"
import { LOOKS } from "./looks"

/** Three courses to tell apart at a glance: a picture, a name, who it's for, when and how much, and a way in. The course's page has the rest. */
export function Courses() {
  return (
    <div className="d-courses" id="courses">
      <div className="d-wrap">
        <p className="d-note"># courses</p>
        <h2>Three online courses, planned for {COURSE_YEAR}</h2>
      </div>
      <div className="d-lineup">
        {COURSES.map(({ id, name, line, when, href, see }) => {
          const Look = LOOKS[id]
          return (
            <article key={id} className="c-course" data-course={id}>
              <Look />
              <div className="c-words">
                <h3>{name}</h3>
                <p>{line}</p>
                <p className="c-when">{when}</p>
                {id === "advanced" ? <p className="c-needs">{ADVANCED_NEEDS.say} <Link href={ADVANCED_NEEDS.href}>{ADVANCED_NEEDS.check}</Link></p> : null}
                {/* its ::after covers the card, so the whole card is the target */}
                <Link href={href} className="c-in">{see}<span className="vh"> in {name}</span></Link>
              </div>
            </article>
          )
        })}
      </div>
      <div className="d-wrap c-join">
        <p>Enrollment isn’t open yet. Join the list for updates; it doesn’t hold a seat.</p>
        <Link href={COURSE_INTEREST_HREF} className="d-btn">Join the course list</Link>
      </div>
    </div>
  )
}

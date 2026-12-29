import Image from "next/image"
import Link from "next/link"
import { Foot, Top } from "../_shared/chrome"
import { CHOICES, pythonOpens } from "../_shared/facts"
import { Apps } from "./apps"
import { Sky } from "./sky"

export default function DirectionD() {
  return (
    <>
      <Top home="/_directions/d" cursor="#ff7d78" />
      <Sky
        day={`${pythonOpens.month} ${pythonOpens.day}, ${pythonOpens.year}`}
      >
        <h1>Where Guam learns to&nbsp;code.</h1>
        <p>Python and AI courses made on Guam. Online, at your own pace.</p>
        <a href="#courses" className="d-go">See courses, from $69</a>
      </Sky>

      <section className="d-wrap d-courses" id="courses">
        <h2>Three courses open in 2027</h2>
        <div className="d-table">
          {CHOICES.map(({ who, course, opens, get, help }, i) => (
            <article key={course.title}>
              <div className="d-for">
                <h3>{who}</h3>
                <p><Link href={i === 0 ? "/_directions/d/python" : course.href}>{course.title}</Link>{get}</p>
              </div>
              <p className="d-when"><b>{opens.month.slice(0, 3)} {opens.day}</b><span>{opens.weekday}, {opens.year}</span></p>
              <p className="d-cost" data-tbd={!help || undefined}><b>{"price" in course ? course.price : course.offer}</b>{help ? <span>{help}</span> : null}</p>
              <Link href={course.interestHref} className="d-link">{course.updateLabel}</Link>
            </article>
          ))}
        </div>
        <p className="d-fine">Planned opening dates, Guam time. Enrollment isn’t open yet, and joining the list doesn’t hold a seat.</p>
      </section>

      <section className="d-wrap d-work">
        <div className="d-head">
          <h2>Our graduates built these.</h2>
          <p>Made in our 2025 bootcamps, which have closed, and shown with sample data. The courses above are smaller first steps.</p>
        </div>
        <Apps />
      </section>

      <section className="d-wrap d-class">
        <Image src="/images/home/cohort1-hybrid-class.webp" alt="A Cohort 1 class with some students in the room and others joining on screen" width={1600} height={1000} sizes="(min-width: 900px) 60vw, 100vw" quality={75} />
        <div>
          <h2>Eleven people started our first two classes. All eleven finished.</h2>
          <p>The new courses go one step at a time. When you have a question, Leon and the CSG team answer it.</p>
        </div>
      </section>

      <section className="d-wrap d-teams">
        <h2>For schools, workplaces and groups</h2>
        <div>
          <p>We taught two AI workshops for University of Guam staff in July 2025. Tell us about your group and we’ll plan one with you.</p>
          <Link href="/for-teams#partner-inquiry" className="d-link">Ask about a workshop</Link>
        </div>
      </section>
      <Foot cursor="#ff7d78" />
    </>
  )
}

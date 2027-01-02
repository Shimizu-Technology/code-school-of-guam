import type { Metadata } from "next"
import Link from "next/link"
import { Stars } from "@/components/site/parts"
import { UnifiedInquiryForm } from "@/components/unified-inquiry-form"
import { ADVANCED_NEEDS, advanced, advancedOpens, everyone, everyoneOpens, HOW_IT_RUNS, python, pythonOpens } from "@/lib/facts"
import { buildSocialMetadata } from "@/lib/metadata"
import { PYTHON_OPENING_WEEK } from "@/lib/course-launch"
import { COURSE_DESCRIPTION, PYTHON_ENROLLMENT } from "@/lib/python-offer"

export const metadata: Metadata = {
  title: "Courses — Python & AI",
  description: COURSE_DESCRIPTION,
  alternates: { canonical: "/courses" },
  ...buildSocialMetadata({
    title: "Courses | Code School of Guam",
    description: COURSE_DESCRIPTION,
    url: "/courses",
  }),
}

const COURSES = [
  { id: "python", who: "I’ve never coded.", course: python, opens: pythonOpens, finish: "You finish with an expense report you built, tested and can explain.", format: python.partsSummary, need: python.requirements },
  { id: "everyone", who: "I’m new to AI.", course: everyone, opens: everyoneOpens, finish: "You practice on messages, bills, notices, claims and scams, and check what the AI says.", format: everyone.partsSummary, need: "A web browser. You can do the checks on paper." },
  { id: "advanced", who: "I use AI at work.", course: advanced, opens: advancedOpens, finish: "You leave with one task you can hand to AI safely. No coding needed.", format: HOW_IT_RUNS, need: ADVANCED_NEEDS.big },
] as const

export default function CoursesPage() {
  return (
    <div>
      <section className="d-night i-hero i-pick">
        <Stars hour={4} />
        <div className="d-wrap i-lead">
          <p className="d-note"># courses</p>
          <h1>Where would you start?</h1>
          <p>Learn practical coding and AI from Guam engineers in three online courses. You work at your own pace.</p>
        </div>
        <ul className="i-doors">
          {COURSES.map(({ id, who, course, opens }) => (
            <li key={id} data-course={id}>
              <Link href={course.href}>
                <span className="d-wrap">
                  <b>{who}</b>
                  <span>{course.title}<small>{opens.prefix} {opens.month} {opens.day} · {"price" in course ? course.price : "Price coming"}</small></span>
                  <svg viewBox="0 0 24 24" width="24" height="24" aria-hidden="true"><path d="M4 12h15M13 6l6 6-6 6" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" /></svg>
                </span>
              </Link>
            </li>
          ))}
        </ul>
      </section>

      <section className="d-day i-band">
        <div className="d-wrap">
          <div className="i-head">
            <h2>What you get, and when</h2>
            {/* Opening-week line (Feb 6–15, 2027): remove after Feb 15. */}
            {python.signup.open && <p>{PYTHON_OPENING_WEEK}</p>}
          </div>
          <div className="i-compare">
            {COURSES.map(({ id, course, opens, finish, format, need }) => {
              const [price, includes] = course.offer.split(" · ")
              const action = "signup" in course ? course.signup : { href: course.interestHref, label: course.updateLabel }
              return (
                <article key={id} data-course={id}>
                  <h3><Link href={course.href}>{course.title}</Link></h3>
                  <p className="i-finish">{finish}</p>
                  <dl>
                    <div><dt>{opens.label}</dt><dd><b>{opens.month} {opens.day}, {opens.year}</b></dd></div>
                    <div><dt>Price</dt><dd><b>{price}</b>{includes ? <span>{includes}</span> : null}</dd></div>
                    <div><dt>Format</dt><dd>{format}</dd></div>
                    <div><dt>You need</dt><dd>{need}{id === "advanced" ? <>. <Link href={`${course.href}#computer`}>Check yours</Link></> : null}</dd></div>
                  </dl>
                  <Link href={action.href} className="d-link">{action.label}</Link>
                </article>
              )
            })}
          </div>
        </div>
      </section>

      <section className="d-day d-sage i-band" id="course-interest">
        <div className="d-wrap i-form">
          <div>
            <h2>Get course updates</h2>
            <p>Pick any that interest you. We’ll email you dates and enrollment updates for those courses.</p>
            <p>{PYTHON_ENROLLMENT}</p>
            {python.signup.open && <Link className="d-btn" href={python.signup.href}>{python.signup.label}</Link>}
            <p>Joining the list doesn’t hold a seat.</p>
          </div>
          <div className="i-card">
            <UnifiedInquiryForm defaultMode="course" readQueryCourse />
          </div>
        </div>
      </section>

      <section className="d-day i-band i-else">
        <div className="d-wrap i-two">
          <div>
            <h2>For a school or a team</h2>
            <p>We teach live AI and coding workshops for schools, workplaces and community groups.</p>
            <Link href="/for-teams" className="d-link">See workshops</Link>
          </div>
          <div>
            <h2>Looking for the bootcamp?</h2>
            <p>The March 2026 bootcamp is closed. You can see what it covered, or ask to hear about a future one.</p>
            <Link href="/programs" className="d-link">Open the bootcamp archive</Link>
          </div>
        </div>
      </section>
    </div>
  )
}

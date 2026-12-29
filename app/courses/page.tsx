import type { Metadata } from "next"
import Link from "next/link"
import { Stars } from "@/components/site/parts"
import { UnifiedInquiryForm } from "@/components/unified-inquiry-form"
import { COURSE_LAUNCH_WINDOW } from "@/lib/course-launch"
import { ADVANCED_NEEDS, advanced, advancedOpens, everyone, everyoneOpens, HOW_IT_RUNS, python, pythonOpens } from "@/lib/facts"
import { buildSocialMetadata } from "@/lib/metadata"
import { SITE_PROMISE } from "@/lib/python-offer"

export const metadata: Metadata = {
  title: "Courses — Python & AI",
  description: `${SITE_PROMISE} Explore three self-paced courses with planned openings from ${COURSE_LAUNCH_WINDOW}.`,
  alternates: { canonical: "/courses" },
  ...buildSocialMetadata({
    title: "Courses | Code School of Guam",
    description: `${SITE_PROMISE} Explore three self-paced courses with planned openings from ${COURSE_LAUNCH_WINDOW}.`,
    url: "/courses",
  }),
}

const COURSES = [
  { id: "python", who: "I’ve never coded.", course: python, opens: pythonOpens, finish: "You finish with an expense report you built, tested and can explain.", format: python.partsSummary, need: "A web browser" },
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
          <p>Learn practical coding and AI from Guam engineers, in three online courses for adults planned for {COURSE_LAUNCH_WINDOW}. You work at your own pace.</p>
        </div>
        <ul className="i-doors">
          {COURSES.map(({ id, who, course, opens }) => (
            <li key={id} data-course={id}>
              <Link href={course.href}>
                <span className="d-wrap">
                  <b>{who}</b>
                  <span>{course.title}<small>Planned for {opens.month} {opens.day} · {"price" in course ? course.price : "Price coming"}</small></span>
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
          </div>
          <div className="i-compare">
            {COURSES.map(({ id, course, opens, finish, format, need }) => {
              const [price, includes] = course.offer.split(" · ")
              return (
                <article key={id} data-course={id}>
                  <h3><Link href={course.href}>{course.title}</Link></h3>
                  <p className="i-finish">{finish}</p>
                  <dl>
                    <div><dt>Planned opening</dt><dd><b>{opens.month} {opens.day}, {opens.year}</b></dd></div>
                    <div><dt>Price</dt><dd><b>{price}</b>{includes ? <span>{includes}</span> : null}</dd></div>
                    <div><dt>Format</dt><dd>{format}</dd></div>
                    <div><dt>You need</dt><dd>{need}{id === "advanced" ? <>. <Link href={`${course.href}#computer`}>Check yours</Link></> : null}</dd></div>
                  </dl>
                  <Link href={course.interestHref} className="d-link">{course.updateLabel}</Link>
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
            <p>Enrollment isn’t open yet, and joining the list doesn’t hold a seat.</p>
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

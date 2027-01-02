import type { Metadata } from "next"
import Link from "next/link"
import { ReportTry } from "@/components/courses/report-try"
import { Py } from "@/components/home/editor"
import { fromFaq } from "@/components/site/faq-answer"
import { Facts, Join, Questions, Stars } from "@/components/site/parts"
import { courseDescription, PYTHON_OPENING_WEEK } from "@/lib/course-launch"
import { HOW_IT_RUNS, python as course, pythonOpens } from "@/lib/facts"
import { buildSocialMetadata } from "@/lib/metadata"
import { LESSON_FORMAT_SUMMARY } from "@/lib/python-offer"
import { STAGES } from "@/lib/python-stages"

export const metadata: Metadata = {
  title: "Python Fundamentals Course",
  description: courseDescription(course),
  alternates: { canonical: "/courses/python-fundamentals" },
  ...buildSocialMetadata({
    title: "Python Fundamentals | Code School of Guam",
    description: courseDescription(course),
    url: "/courses/python-fundamentals",
    card: "python-fundamentals",
  }),
}

export default function PythonFundamentalsPage() {
  const { signup } = course
  return (
    <div>
      <section className="d-night i-hero i-py">
        <Stars hour={1} />
        <div className="d-wrap">
          <div className="i-lead">
            <p className="d-note"># python fundamentals · {pythonOpens.year}</p>
            <h1>Write your first useful Python program.</h1>
            <div className="i-enroll">
              <div>
                <p className="i-signup">{signup.status}</p>
                <p className="i-offer">{course.offer}</p>
              </div>
              <Link className="d-btn" href={signup.href}>{signup.label}</Link>
            </div>
            {/* Opening-week line (Feb 6–15, 2027): remove after Feb 15. */}
            <p className="i-try i-guardian">{PYTHON_OPENING_WEEK}</p>
            <p className="i-try">{course.audience}. This is a short version of what you’ll build. The numbers are yours to change.</p>
          </div>
          <ReportTry />
        </div>
      </section>

      <section className="d-day i-band">
        <div className="d-wrap">
          <Facts facts={[
            { label: "How it runs", big: HOW_IT_RUNS, small: `${course.partsSummary}. ${course.pace}.` },
            { label: "What you need", big: course.requirements, small: "Nothing to install, and no coding experience" },
          ]} />
        </div>

        <div className="d-wrap i-gap" id="course-map">
          <div className="i-head">
            <h2>Four steps to a report you built, tested and can explain</h2>
            <p>Each part teaches one idea, and stops for you to try it. Tap a step to see its code and what it prints.</p>
          </div>
          <ol className="i-steps">
            {STAGES.map(({ title, text, code, out }, i) => (
              <li key={title}>
                <details name="step" open={i === 0}>
                  <summary><span>{i + 1}</span>{title}</summary>
                  <div>
                    <p>{text}</p>
                    <pre><code>{code.split("\n").map((line, n) => <span key={n}><Py>{line}</Py>{"\n"}</span>)}</code><samp>{out}</samp></pre>
                  </div>
                </details>
              </li>
            ))}
          </ol>
        </div>

        <div className="d-wrap i-asks i-gap">
          <h2>Before you join</h2>
          <Questions items={[
            { q: "How long is each lesson?", a: <p>{LESSON_FORMAT_SUMMARY}</p> },
            { q: "Do I need a Mac, or a fast computer?", a: <p>You don’t need a Mac. You write and run Python in your browser, in <a href="https://code.shimizu-technology.com/" target="_blank" rel="noopener noreferrer">Hafa Code</a>. Setting up Python on your own computer and using GitHub are optional.</p> },
            { q: "When do I turn in my project?", a: <p>Any time during your support window. You turn it in on Hafa Class (formerly CSG Learn), where the lessons live. We’ll share access, support and refund terms in writing before {signup.open ? "payment" : "enrollment opens"}.</p> },
            fromFaq("Can I take a course from outside Guam?"),
            fromFaq("Is there an age requirement?"),
          ]} />
        </div>
      </section>

      <Join hour={7} title={signup.open ? course.title : "Get a note when Python opens"} href={signup.href} label={signup.label}>
        {signup.status}{!signup.open && " Joining the list doesn’t hold a seat."}
        {/* Opening-week line (Feb 6–15, 2027): remove after Feb 15. */}
        {" "}<span className="block mt-3">{PYTHON_OPENING_WEEK}</span>
      </Join>
    </div>
  )
}

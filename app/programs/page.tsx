import Link from "next/link"
import { Join, Stars } from "@/components/site/parts"
import { BOOTCAMP_TUITION } from "@/lib/facts"

const WEEKS = [
  { weeks: "Weeks 1–3", title: "Build a foundation", detail: "Terminal, Git, HTML, CSS, JavaScript, Ruby and problem solving. Writing and explaining code before relying on AI." },
  { weeks: "Weeks 4–5", title: "Add a backend", detail: "Ruby on Rails and PostgreSQL: modeling data, and using AI to ask better questions." },
  { weeks: "Weeks 6–7", title: "Connect the full stack", detail: "Rails APIs, React, state, authentication and deployment." },
  { weeks: "Weeks 8–9", title: "Build with more independence", detail: "Larger applications, tests, and reviewing AI-assisted work." },
  { weeks: "Weeks 10–12", title: "Study AI engineering", detail: "Python, model APIs, chatbots, retrieval, vector databases, agents and evaluations." },
  { weeks: "Weeks 13–17", title: "Finish and present a capstone", detail: "Design, build, review, deploy, document and present a complete project." },
] as const

export default function ProgramsPage() {
  return (
    <div>
      <section className="d-night i-hero">
        <Stars hour={5} />
        <div className="d-wrap i-lead">
          <p className="d-note"># bootcamp archive</p>
          <h1>The March 2026 bootcamp</h1>
          <p>Cohort 3 began March 2, 2026 and is closed to new students. We haven’t announced another one. This page keeps a record of what it covered.</p>
        </div>
      </section>

      <section className="d-day i-band">
        <div className="d-wrap">
          <dl className="i-facts">
            <div><dt>Original schedule</dt><dd><b>Under six months</b><span>Including prework. Enrolled learners now follow their own completion or restart schedules.</span></dd></div>
            <div><dt>Teaching</dt><dd><b>Live on Zoom</b><span>Tuesday and Thursday evenings in Guam at first, with exercises, recordings and individual support in between.</span></dd></div>
            <div><dt>Historical tuition</dt>{" "}<dd><b>{BOOTCAMP_TUITION}</b>{" "}<span>for the March 2026 cohort.</span></dd></div>
          </dl>
        </div>
        <div className="d-wrap i-gap" id="curriculum">
          <div className="i-head">
            <h2>What it taught, week by week</h2>
            <p>This was the original plan for that cohort. A future one would publish its own schedule and terms.</p>
          </div>
          <ol className="i-years i-weeks">
            {WEEKS.map(({ weeks, title, detail }) => <li key={weeks}><p className="d-note"># {weeks.toLowerCase()}</p><div><h3>{title}</h3><p>{detail}</p></div></li>)}
          </ol>
        </div>
      </section>

      <section className="d-day d-sage i-band">
        <div className="d-wrap i-two">
          <div>
            <h2>Want to start smaller?</h2>
            <p>Our courses now are shorter, online and self-paced. Python Fundamentals starts from zero.</p>
            <Link href="/courses" className="d-btn">See the courses</Link>
          </div>
          <div>
            <h2>See what graduates made</h2>
            <p>Graduates of our two 2025 bootcamps present their own apps.</p>
            <Link href="/projects" className="d-link">Open student work</Link>
          </div>
        </div>
      </section>

      <Join hour={23} title="Hear about a future bootcamp" href="/interest" label="Get bootcamp updates">Leave your name and email, and we’ll write if we schedule another cohort.</Join>
    </div>
  )
}

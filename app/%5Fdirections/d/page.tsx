import Image from "next/image"
import Link from "next/link"
import { buildHafaCodePythonUrl } from "@/lib/hafa-code-link"
import { DEFAULT_PYTHON_CODE, EDITOR_LINES, EDITOR_OUTPUT, HERO_FILENAME, HERO_STARTER_KEY } from "@/lib/python-sample"
import { Foot, Top } from "../_shared/chrome"
import { CHOICES, pythonOpens } from "../_shared/facts"
import { App } from "./apps"
import { Editor, Line, Py } from "./editor"
import { Fix } from "./fix"
import { Lesson } from "./lesson"

const REPORT_URL = buildHafaCodePythonUrl(DEFAULT_PYTHON_CODE, { title: "Expense summary", filename: HERO_FILENAME, starterKey: HERO_STARTER_KEY })

export default function DirectionD() {
  return (
    <>
      <Top home="/_directions/d" cursor="#ff8a85" />
      <Lesson day={`${pythonOpens.month} ${pythonOpens.day}, ${pythonOpens.year}`}>
        <h1>Where Guam learns to&nbsp;code.</h1>
        <p>Python and AI courses made on Guam. Your first program is right here. <a href="#courses">See courses, from $69</a></p>
      </Lesson>

      <section className="d-day">
        <div className="d-wrap d-class">
          <Image src="/images/home/cohort2-working-session.webp" alt="An instructor leans in to help a student at a laptop while classmates work around the table" width={1600} height={1000} sizes="(min-width: 1240px) 760px, 100vw" quality={80} />
          <div>
            <h2>Eleven people started our first two classes. <span>All eleven finished.</span></h2>
            <p>The 2027 courses are smaller and online, one step at a time. When you have a question, Leon and the CSG team answer it.</p>
          </div>
        </div>

        <div className="d-wrap d-courses" id="courses">
          <p className="d-note"># courses</p>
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
        </div>

        <div className="d-wrap d-write">
          <div className="d-write-head">
            <p className="d-note"># python fundamentals</p>
            <h2>What you’ll learn to write</h2>
          </div>
          <div className="d-step">
            <h3>Early on, you make a program decide</h3>
            <p>This one checks what you spent against a $120 budget. It has one bug, and we left it in for you.</p>
            <Fix />
          </div>
          <div className="d-step">
            <h3>By the end, you write the whole report</h3>
            <p>It adds up what you spent, lists each cost and tells you what’s left. You’ll be able to explain every line.</p>
            <Editor
              file={HERO_FILENAME}
              label="The expense report you build in the course"
              bar={<div className="d-printed"><p>It prints</p><samp>{EDITOR_OUTPUT.join("\n")}</samp></div>}
            >
              {EDITOR_LINES.map((line, i) => <Line key={i} n={i + 1}><Py>{line}</Py></Line>)}
            </Editor>
            <a href={REPORT_URL} target="_blank" rel="noopener noreferrer" className="d-link">Open it in Hafa Code and change it</a>
          </div>
        </div>
      </section>

      <section className="d-night d-work">
        <div className="d-wrap">
          <div className="d-head">
            <div>
              <p className="d-note"># student work</p>
              <h2>Then people build their own.</h2>
              <p>Our 2025 bootcamp graduates made these four apps. The bootcamps have closed, and the courses above are smaller first steps.</p>
            </div>
            <Image src="/images/home/mini-capstone-demo.webp" alt="A student points at an app on a large TV while classmates watch from the table" width={1600} height={743} sizes="(min-width: 960px) 640px, 100vw" quality={80} />
          </div>
          <App i={0} />
          <div className="d-three">{[1, 2, 3].map((i) => <App key={i} i={i} />)}</div>
          <p className="d-fine">Screens show sample data. <Link href="/projects">See more student work</Link></p>
        </div>
      </section>

      <section className="d-day d-teams">
        <div className="d-wrap">
          <Image src="/images/uog-intro-to-ai.webp" alt="University of Guam staff at one of the July 2025 AI workshops" width={1200} height={900} sizes="(min-width: 960px) 700px, 100vw" quality={80} />
          <div>
            <p className="d-note"># groups</p>
            <h2>For schools, workplaces and groups</h2>
            <p>We taught two AI workshops for University of Guam staff in July 2025. Tell us about your group and we’ll plan one with you.</p>
            <Link href="/for-teams#partner-inquiry" className="d-btn">Ask about a workshop</Link>
          </div>
        </div>
      </section>
      <div className="d-night"><Foot cursor="#ff8a85" /></div>
    </>
  )
}

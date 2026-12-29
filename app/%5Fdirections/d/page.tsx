import Image from "next/image"
import Link from "next/link"
import { buildHafaCodePythonUrl } from "@/lib/hafa-code-link"
import { COURSE_INTEREST_HREF } from "@/lib/python-offer"
import { Foot, Top } from "../_shared/chrome"
import { CHOICES, python, pythonOpens } from "../_shared/facts"
import { Apps } from "./apps"
import { Editor, Line, Py } from "./editor"
import { Fix } from "./fix"
import { Lesson } from "./lesson"
import { LOOKS } from "./looks"
import { REPORT_FILE, REPORT_LINES, REPORT_PRINTS } from "./report"

const REPORT_URL = buildHafaCodePythonUrl(REPORT_LINES.join("\n"), { title: "Expense report", filename: REPORT_FILE, starterKey: "csg-site-expense-report" })

export default function DirectionD() {
  return (
    <>
      <Top home="/_directions/d" />
      <div id="content" tabIndex={-1}>
        <Lesson day={`${pythonOpens.month} ${pythonOpens.day}, ${pythonOpens.year}`}>
          <h1>Where Guam learns to&nbsp;code.</h1>
          <p>Python and AI courses made on Guam. Change the 3 to 6 and press Run to draw six hours of sky.</p>
        </Lesson>

        <section className="d-day">
          <div className="d-wrap d-class">
            <Image src="/directions/class.webp" alt="Two students side by side at their laptops, one with a code editor open" width={690} height={430} quality={90} sizes="(min-width: 960px) 640px, 100vw" />
            <div>
              <h2>Eleven people started our first two classes. <span>All eleven finished.</span></h2>
              <p>Now we’re making three online courses, taught by Guam engineers. When you have a question, the CSG team answers it.</p>
            </div>
          </div>

          <div className="d-wrap d-courses" id="courses">
            <p className="d-note"># courses</p>
            <h2>Three courses open in 2027</h2>
            <p className="d-how">All three are online and self-paced. Enrollment isn’t open yet. Join the list and we’ll send you updates; it doesn’t hold a seat.</p>
            <div className="d-table">
              {CHOICES.map(({ who, course, opens, get, how, help }, i) => {
                const Look = LOOKS[i]
                return (
                  <article key={course.title}>
                    <div className="d-for">
                      <p className="d-who">{who}</p>
                      <h3><Link href={i === 0 ? "/_directions/d/python" : course.href}>{"subtitle" in course ? `${course.title}: ${course.subtitle}` : course.title}</Link></h3>
                      <p>{get}</p>
                      <p className="d-format">{how}</p>
                    </div>
                    <dl className="d-deal">
                      <div><dt>Planned opening</dt><dd><b>{opens.month.slice(0, 3)} {opens.day}</b><span>{opens.weekday}, {opens.year}</span></dd></div>
                      <div data-tbd={!help || undefined}><dt>Price</dt><dd><b>{"price" in course ? course.price : course.offer}</b>{help ? <span>{help}</span> : null}</dd></div>
                    </dl>
                    <Look />
                    <Link href={course.interestHref} className="d-link">{course.updateLabel}</Link>
                  </article>
                )
              })}
            </div>
            <Link href={COURSE_INTEREST_HREF} className="d-btn d-join">Join the course list</Link>
          </div>
        </section>

        <section className="d-night d-write">
          <div className="d-wrap">
            <p className="d-note"># python fundamentals</p>
            <h2>Fix your first bug</h2>
            <p className="d-how">Making a program decide is one of the first things you’ll learn. This one checks three amounts against a $120 budget. It has one bug, and we left it in for you.</p>
            <Fix />
            <div className="d-report">
              <div>
                <h3>By the end, you write an expense report</h3>
                <p>This short version adds up three costs and says what’s left of $120. Go over, and it says by how much.</p>
                <p className="d-links">
                  <Link href={python.interestHref} className="d-btn">{python.updateLabel}</Link>
                  <a href={REPORT_URL} target="_blank" rel="noopener noreferrer" className="d-link">Open it in Hafa Code</a>
                </p>
              </div>
              <div>
                <samp>{REPORT_PRINTS.join("\n")}</samp>
                <details className="d-code-box">
                  <summary>See the code</summary>
                  <Editor file={REPORT_FILE} label="A short version of the expense report">
                    {REPORT_LINES.map((line, i) => <Line key={i} n={i + 1}><Py>{line}</Py></Line>)}
                  </Editor>
                </details>
              </div>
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
              <Image src="/images/home/mini-capstone-demo.webp" alt="A student points at an app on a large TV while classmates watch from the table" width={1600} height={743} sizes="(min-width: 960px) 640px, 100vw" />
            </div>
            <Apps />
            <p className="d-fine">Screens show sample data. <Link href="/projects">See more student work</Link></p>
          </div>
        </section>

        <section className="d-day d-teams">
          <div className="d-wrap">
            <Image src="/directions/uog.webp" alt="University of Guam staff at one of the July 2025 AI workshops" width={1200} height={372} quality={90} sizes="(min-width: 960px) 760px, 100vw" />
            <div>
              <p className="d-note"># groups</p>
              <h2>For schools, workplaces and groups</h2>
              <p>We taught two AI workshops for University of Guam staff in July 2025. Tell us about your group and we’ll plan one with you.</p>
              <Link href="/for-teams#partner-inquiry" className="d-btn">Ask about a workshop</Link>
            </div>
          </div>
        </section>
      </div>
      <div className="d-night"><Foot /></div>
    </>
  )
}

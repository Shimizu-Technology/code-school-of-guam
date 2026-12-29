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
import { REPORT_FILE, REPORT_LINES } from "./report"

/** The window's height, read once before the first paint. The hero is sized from this, never from svh or vh:
 * Chrome on iPhone changes those each time its bars hide, and the page would jump. lesson.tsx reads it again only when the width changes. */
const READ_HEIGHT = 'document.currentScript.parentElement.style.setProperty("--win",innerHeight+"px")'
const REPORT_URL = buildHafaCodePythonUrl(REPORT_LINES.join("\n"), { title: "Expense report", filename: REPORT_FILE, starterKey: "csg-site-expense-report" })

/** Two first screens to compare: ?hero=c and ?hero=d2 (what opens without one). */
export default async function DirectionD({ searchParams }: { searchParams: Promise<{ hero?: string }> }) {
  const asked = (await searchParams).hero
  const hero = asked === "c" || asked === "d2" ? asked : "d2"
  return (
    <>
      <Top home="/_directions/d" />
      <div id="content" tabIndex={-1} suppressHydrationWarning>
        <script dangerouslySetInnerHTML={{ __html: READ_HEIGHT }} />
        <Lesson key={hero} hero={hero} day={`${pythonOpens.month} ${pythonOpens.day}, ${pythonOpens.year}`}>
          <h1>Where Guam learns to&nbsp;code.</h1>
        </Lesson>

        <section className="d-day">
          <div className="d-wrap d-class">
            <Image src="/directions/class.webp" alt="Two students side by side at their laptops, one with a code editor open" width={1600} height={997} sizes="(min-width: 960px) 640px, 100vw" />
            <div>
              <h2>Eleven people started our first two classes. <span>All eleven finished.</span></h2>
              <p>Guam engineers teach our new courses, and the CSG team answers your questions.</p>
            </div>
          </div>

          <div className="d-wrap d-courses" id="courses">
            <p className="d-note"># courses</p>
            <h2>Three courses open in 2027</h2>
            <p className="d-how">All three are for adults, online and self-paced. Enrollment isn’t open yet. Join the list and we’ll send you updates; it doesn’t hold a seat.</p>
            <div className="d-table">
              {CHOICES.map((choice, i) => {
                const { who, course, opens, get, how, help } = choice
                const Look = LOOKS[i]
                return (
                  <article key={course.title}>
                    <div className="d-for">
                      <p className="d-who">{who}</p>
                      <h3><Link href={i === 0 ? "/_directions/d/python" : course.href}>{"subtitle" in course ? `${course.title}: ${course.subtitle}` : course.title}</Link></h3>
                      <p>{get}</p>
                      <p className="d-format">{how}</p>
                      {"needs" in choice ? <ul className="d-needs">{choice.needs.map(({ need, what }) => <li key={need}><b>{need}:</b> {what}</li>)}</ul> : null}
                    </div>
                    <dl className="d-deal">
                      <div><dt>Planned opening</dt><dd><b>{opens.month.slice(0, 3)} {opens.day}</b><span>{opens.weekday}, {opens.year}</span></dd></div>
                      <div data-tbd={!help || undefined}><dt>Price</dt><dd><b>{"price" in course ? course.price : course.offer}</b>{help ? <span>{help}</span> : null}</dd></div>
                    </dl>
                    <Look />
                    <Link href={course.interestHref} className="d-link d-get">{course.updateLabel}</Link>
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
            <p className="d-how">This program checks three amounts against a $120 budget. It has one bug, and we left it in for you.</p>
            <Fix />
            <div className="d-report">
              <div>
                <h3>By the end, you write an expense report</h3>
                <p>This short version adds up three costs and says what’s left of $120. Go over, and it says by how much.</p>
              </div>
              <p className="d-links">
                <Link href={python.interestHref} className="d-btn">{python.updateLabel}</Link>
                <a href={REPORT_URL} target="_blank" rel="noopener noreferrer" className="d-link">Open it in Hafa Code</a>
              </p>
              <details className="d-code-box">
                <summary>See the code</summary>
                <Editor file={REPORT_FILE} label="A short version of the expense report">
                  {REPORT_LINES.map((line, i) => <Line key={i} n={i + 1}><Py>{line}</Py></Line>)}
                </Editor>
              </details>
            </div>
          </div>
        </section>

        <section className="d-day d-sage d-work">
          <div className="d-wrap">
            <div className="d-head">
              <p className="d-note"># student work</p>
              <h2>Then people build their own.</h2>
              <p>Our 2025 bootcamp graduates made these four apps. The bootcamps have closed, and the courses above are smaller first steps.</p>
            </div>
            <Apps />
            <p className="d-fine">Screens show sample data. <Link href="/projects">See more student work</Link></p>
          </div>
        </section>

        <section className="d-day d-teams">
          <div className="d-wrap">
            <Image src="/directions/uog.webp" alt="University of Guam staff at one of the July 2025 AI workshops" width={1280} height={397} quality={90} sizes="(min-width: 960px) 760px, 100vw" className="d-wide-shot" />
            <Image src="/directions/uog-phone.webp" alt="University of Guam staff at one of the July 2025 AI workshops" width={900} height={480} quality={90} sizes="100vw" className="d-phone-shot" />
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

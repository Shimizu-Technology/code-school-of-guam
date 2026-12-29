import type { Metadata } from "next"
import Image from "next/image"
import Link from "next/link"
import { buildHafaCodePythonUrl } from "@/lib/hafa-code-link"
import { python, pythonOpens, skyIsOpeningNight } from "@/lib/facts"
import { Apps } from "@/components/home/apps"
import { Courses } from "@/components/home/courses"
import { Editor, Line, Py } from "@/components/home/editor"
import { Fix } from "@/components/home/fix"
import { Lesson } from "@/components/home/lesson"
import { COURSE_LAUNCH_WINDOW } from "@/lib/course-launch"
import { REPORT_FILE, REPORT_LINES } from "@/lib/expense-report"
import { buildSocialMetadata } from "@/lib/metadata"
import { SITE_PROMISE } from "@/lib/python-offer"

export const metadata: Metadata = {
  alternates: { canonical: "/" },
  ...buildSocialMetadata({
    title: "Code School of Guam — Practical Coding & AI Courses",
    description: `${SITE_PROMISE} Explore three self-paced courses with planned openings from ${COURSE_LAUNCH_WINDOW}.`,
    url: "https://codeschoolofguam.com",
  }),
}

/** The window's height, read once before the first paint. The hero is sized from this, never from svh or vh:
 * Chrome on iPhone changes those each time its bars hide, and the page would jump. lesson.tsx reads it again only when the width changes. */
const READ_HEIGHT = 'document.currentScript.parentElement.style.setProperty("--win",innerHeight+"px")'
/** Links to the old Home's sections. Most land on the section here that has the same thing. These two moved to a page of their own. */
const MOVED = '(function(){var to={"#path":"/courses/python-fundamentals#course-map","#home-faq":"/faq"};function go(){if(location.pathname==="/"&&to[location.hash])location.replace(to[location.hash])}go();addEventListener("hashchange",go)})()'
const REPORT_URL = buildHafaCodePythonUrl(REPORT_LINES.join("\n"), { title: "Expense report", filename: REPORT_FILE, starterKey: "csg-site-expense-report" })

export default function HomePage() {
  return (
      <div id="content" suppressHydrationWarning>
        <script dangerouslySetInnerHTML={{ __html: READ_HEIGHT }} />
        <script dangerouslySetInnerHTML={{ __html: MOVED }} />
        <Lesson day={skyIsOpeningNight ? `${pythonOpens.month} ${pythonOpens.day}, ${pythonOpens.year}` : null}>
          <h1>Where Guam learns to&nbsp;code.</h1>
        </Lesson>

        <section className="d-day" id="teaching">
          <div className="d-wrap d-class">
            <Image src="/images/class.webp" alt="Two students side by side at their laptops, one with a code editor open" width={1600} height={997} sizes="(min-width: 960px) 640px, 100vw" />
            <div>
              <h2>Eleven people started our first two classes. <span>All eleven finished.</span></h2>
              <p>Guam engineers teach our new courses, and the CSG team answers your questions.</p>
            </div>
          </div>

          <Courses />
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

        <section className="d-day d-sage d-work" id="work">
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

        <section className="d-day d-teams" id="partners">
          <div className="d-wrap">
            <Image src="/images/uog.webp" alt="University of Guam staff at one of the July 2025 AI workshops" width={1280} height={397} quality={90} sizes="(min-width: 960px) 760px, 100vw" className="d-wide-shot" />
            <Image src="/images/uog-phone.webp" alt="University of Guam staff at one of the July 2025 AI workshops" width={900} height={480} quality={90} sizes="100vw" className="d-phone-shot" />
            <div>
              <p className="d-note"># groups</p>
              <h2>For schools, workplaces and groups</h2>
              <p>We taught two AI workshops for University of Guam staff in July 2025. Tell us about your group and we’ll plan one with you.</p>
              <Link href="/for-teams#partner-inquiry" className="d-btn">Ask about a workshop</Link>
            </div>
          </div>
        </section>
      </div>
  )
}

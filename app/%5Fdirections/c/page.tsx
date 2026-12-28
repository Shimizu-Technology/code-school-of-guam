import Image from "next/image"
import Link from "next/link"
import { AppStill } from "../_shared/app-still"
import { Foot, Top } from "../_shared/chrome"
import { CHOICES } from "../_shared/facts"
import { Printer } from "./printer"
import { monthText, Pen, Sheet } from "./sheet"

const OPENS = CHOICES.map(({ course, opens }) => ({ year: opens.year, month: opens.date.getMonth() + 1, day: opens.day, say: course.title.split(" ")[0] }))

export default function DirectionC() {
  return (
    <>
      <Top home="/_directions/c" gear="#15181d" cursor="#d8232a" />
      <section className="c-first">
        <Printer opens={OPENS}>
          <h1>Five lines of Python printed this calendar.</h1>
          <p>Change two numbers and it prints yours. We teach Python and AI from Guam, online, at your own pace.</p>
        </Printer>
      </section>

      <section className="c-done">
        <h2>Already on the wall.</h2>
        <p>Everyone who started our first two classes finished, eleven people in all, and they showed what they built.</p>
        <div className="c-pages">
          <div className="c-page c-big">
            <AppStill i={0} sizes="(min-width: 900px) 620px, 100vw" />
            <Sheet small text={monthText(2025, 12)} notes={[{ day: 12, say: "Cohort 2 presents" }]} foot="12th: Cohort 2 presents" />
          </div>
          <div className="c-row">
            <div className="c-page">
              <AppStill i={1} sizes="(min-width: 900px) 400px, 84vw" />
              <Sheet small text={monthText(2025, 5)} notes={[{ day: 9, say: "Cohort 1 presents" }]} foot="9th: Cohort 1 presents" />
            </div>
            <div className="c-page">
              <figure>
                <Image src="/images/home/cohort1-graduation-dinner.webp" alt="Graduates, instructors and guests at a long dinner table" width={1600} height={1200} sizes="(min-width: 900px) 400px, 84vw" quality={75} />
                <figcaption><h3>Graduation dinner</h3><p>Cohort 1, with instructors and guests.</p></figcaption>
              </figure>
              <Sheet small text={monthText(2025, 6)} foot="We ate." />
            </div>
            <div className="c-page">
              <figure>
                <Image src="/images/uog-intro-to-ai.webp" alt="University of Guam staff at an AI workshop" width={1200} height={900} sizes="(min-width: 900px) 400px, 84vw" quality={75} />
                <figcaption><h3>Two AI workshops</h3><p>For University of Guam staff.</p></figcaption>
              </figure>
              <Sheet small text={monthText(2025, 7)} notes={[{ day: 9, say: "workshop" }, { day: 10, say: "workshop" }]} foot="9th and 10th: at UOG" />
            </div>
          </div>
        </div>
        <p className="c-fine">BlueStar and Indecisive were built in our 2025 bootcamps, which have closed. The 2027 courses are smaller first steps. <Link href="/projects" className="c-link">See more student work</Link></p>
      </section>

      <section className="c-pick" id="courses">
        <h2>Circle one.</h2>
        {CHOICES.map(({ who, course, opens, get, help }, i) => (
          <article key={course.title}>
            <p className="c-date"><span>{opens.weekday}</span><b>{opens.day}<Pen /></b><span>{opens.month} {opens.year}</span></p>
            <div>
              <h3>{who}</h3>
              <p><Link href={i === 0 ? "/_directions/c/python" : course.href}>{course.title}</Link>. {get}</p>
            </div>
            <div className="c-take">
              <p className="c-price"><b>{"price" in course ? course.price : course.offer}</b>{help ? <span>{help}</span> : null}</p>
              <Link href={course.interestHref} className="c-btn">{course.updateLabel}</Link>
            </div>
          </article>
        ))}
        <p className="c-fine">Planned opening dates, Guam time. Enrollment isn’t open yet, and joining the list doesn’t hold a seat.</p>
      </section>

      <section className="c-teams">
        <div>
          <h2>Which day works for your team?</h2>
          <p>AI at work, AI for teachers, parent and guardian nights. Tell us about your school, workplace or group and we’ll plan a workshop with you.</p>
          <Link href="/for-teams#partner-inquiry" className="c-btn">Ask about a workshop</Link>
        </div>
        <Image src="/images/home/cohort2-working-session.webp" alt="An instructor leaning in to help a student at a laptop during a Cohort 2 class" width={1600} height={1000} sizes="(min-width: 900px) 50vw, 100vw" quality={75} />
      </section>
      <Foot gear="#fff" cursor="#ffd9d2" />
    </>
  )
}

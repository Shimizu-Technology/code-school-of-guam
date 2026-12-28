import Image from "next/image"
import Link from "next/link"
import { AppStill } from "../_shared/app-still"
import { Foot, Top } from "../_shared/chrome"
import { CHOICES } from "../_shared/facts"
import { FindIt } from "./find-it"
import { FirstLesson } from "./first-lesson"

export default function DirectionA() {
  return (
    <>
      <Top home="/_directions/a" gear="#9d2a2c" cursor="#17202b" />
      <section className="a-first">
        <div>
          <h1>Where Guam <em>learns to <span>code.<svg viewBox="0 0 200 20" preserveAspectRatio="none" aria-hidden="true"><path pathLength={1} d="M4 13C52 5 128 3 196 9" /></svg></span></em></h1>
          <p>Python and AI courses made on Guam. Online, at your own pace, and you can start right here.</p>
        </div>
        <FirstLesson />
      </section>

      <section className="a-apps">
        <div className="a-star">
          <AppStill i={0} sizes="(min-width: 900px) 700px, 100vw" second={<h2>Our graduates built these.</h2>} />
        </div>
        <div className="a-more">
          {[1, 2, 3].map((i) => <AppStill key={i} i={i} sizes="(min-width: 900px) 400px, 82vw" />)}
        </div>
        <p className="a-fine">Made in our 2025 bootcamps, which have closed. The courses below are smaller first steps. <Link href="/projects">See more student work</Link></p>
      </section>

      <section className="a-check">
        <div>
          <h2>AI writes well. It also gets things wrong.</h2>
          <p>So we teach you to check it. Try one.</p>
        </div>
        <FindIt />
      </section>

      <section className="a-pick" id="courses">
        <h2>Start where you are.</h2>
        {CHOICES.map(({ who, course, opens, get, help }, i) => (
          <article key={course.title} data-c={i}>
            <div className="a-who">
              <h3>{who}</h3>
              <p><Link href={i === 0 ? "/_directions/a/python" : course.href}>{course.title}</Link>. {get}</p>
            </div>
            <p className="a-when"><b>{opens.month.slice(0, 3)} {opens.day}</b><span>{opens.weekday}, {opens.year}</span></p>
            <p className="a-cost" data-tbd={!help}><b>{"price" in course ? course.price : course.offer}</b>{help ? <span>{help}</span> : null}</p>
            <Link href={course.interestHref} className="a-btn">{course.updateLabel}</Link>
          </article>
        ))}
        <p className="a-fine">Planned opening dates, Guam time. Enrollment isn’t open yet, and joining the list doesn’t hold a seat.</p>
      </section>

      <section className="a-class">
        <Image src="/images/home/cohort1-hybrid-class.webp" alt="A Cohort 1 class with some students in the room and others joining on screen" width={1600} height={1000} sizes="100vw" quality={75} />
        <div>
          <h2>Eleven people started our first two classes. All eleven finished.</h2>
          <p>The new courses are smaller and go one step at a time. When you have a question, Leon and the CSG team answer it.</p>
        </div>
      </section>

      <section className="a-teams">
        <div>
          <h2>Bring us to your team.</h2>
          <p>We taught two AI workshops for University of Guam staff in July 2025. Tell us about your school, workplace or group and we’ll plan one with you.</p>
          <Link href="/for-teams#partner-inquiry" className="a-btn">Ask about a workshop</Link>
        </div>
        <Image src="/images/uog-intro-to-ai.webp" alt="University of Guam staff at one of the July 2025 AI workshops" width={1200} height={900} sizes="(min-width: 900px) 50vw, 100vw" quality={75} />
      </section>
      <Foot gear="#f2a7a2" cursor="#fff" />
    </>
  )
}

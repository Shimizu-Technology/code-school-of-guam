import Image from "next/image"
import Link from "next/link"
import { AppStill } from "../_shared/app-still"
import { Foot, Top } from "../_shared/chrome"
import { CHOICES } from "../_shared/facts"
import { BreakIt, Party } from "./party"
import { CheckCard, Quotes, Receipt } from "./objects"

const OBJECTS = [<Receipt key="r" />, <CheckCard key="c" />, <Quotes key="q" />]

export default function DirectionB() {
  return (
    <>
      <Top home="/_directions/b" gear="#17614a" cursor="#cd410e" />
      <section className="b-first">
        <Party>
          <h1>If you can plan a party, you can write code.</h1>
          <p>We teach Python and AI from Guam, online and at your own pace. Start here: add five people.</p>
        </Party>
      </section>

      <section className="b-oops">
        <div>
          <h2>Now break it.</h2>
          <p>Programs break all the time, and Python tells you where. Take out one quote mark and see.</p>
        </div>
        <BreakIt />
      </section>

      <section className="b-apps">
        <h2>Our graduates built these.</h2>
        <AppStill
          i={0}
          sizes="(min-width: 900px) 760px, 100vw"
          second={<Image className="b-second" src="/directions/bluestar-dashboard.webp" alt="BlueStar’s lists of star patterns, wave patterns and bird migrations" width={1086} height={968} sizes="440px" />}
        />
        <div className="b-more">
          {[1, 2, 3].map((i) => <AppStill key={i} i={i} sizes="(min-width: 900px) 400px, 80vw" />)}
        </div>
        <p className="b-note">Made by graduates of our 2025 bootcamps, which have closed. The courses below are smaller first steps.</p>
      </section>

      <section className="b-pick" id="courses">
        <h2>Which one is you?</h2>
        {CHOICES.map(({ who, course, opens, get, help }, i) => (
          <article key={course.title} data-c={i}>
            <div>
              <h3>“{who}”</h3>
              <p className="b-name"><Link href={i === 0 ? "/_directions/b/python" : course.href}>{course.title}</Link></p>
              <p>{get}</p>
              <p className="b-deal"><b>{"price" in course ? course.price : course.offer}</b><b>{opens.month} {opens.day}</b>{help ? <span>{help}</span> : null}</p>
              <Link href={course.interestHref} className="b-btn">{course.updateLabel}</Link>
            </div>
            {OBJECTS[i]}
          </article>
        ))}
        <p className="b-note">Planned opening dates, Guam time. Enrollment isn’t open yet, and joining the list doesn’t hold a seat.</p>
      </section>

      <section className="b-dinner">
        <Image src="/images/home/cohort1-graduation-dinner.webp" alt="Graduates, instructors and guests around a long green table covered in plates" width={1600} height={1200} sizes="100vw" quality={75} />
        <div>
          <h2>We throw parties too.</h2>
          <p>This is our first graduation dinner, June 2025. Eleven people started our first two classes, and all eleven finished.</p>
        </div>
      </section>

      <section className="b-teams">
        <div>
          <h2>Got a whole office?</h2>
          <p>We taught two AI workshops for University of Guam staff in July 2025. Tell us about your school, workplace or group and we’ll plan one for you.</p>
          <Link href="/for-teams#partner-inquiry" className="b-btn">Ask about a workshop</Link>
        </div>
        <Image src="/images/uog-intro-to-ai.webp" alt="University of Guam staff at one of the July 2025 AI workshops" width={1200} height={900} sizes="(min-width: 900px) 55vw, 100vw" quality={75} />
      </section>
      <Foot gear="#ffd24a" cursor="#fff" />
    </>
  )
}

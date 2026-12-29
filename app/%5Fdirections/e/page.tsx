import Image from "next/image"
import Link from "next/link"
import { Foot, Top } from "../_shared/chrome"
import { CHOICES } from "../_shared/facts"
import { Reveal } from "./reveal"
import { Shot } from "./shot"

export default function DirectionE() {
  return (
    <>
      <Top home="/_directions/e" cursor="#9d2a2c" />
      <section className="e-wrap e-first">
        <h1>Every app starts as a few lines.</h1>
        <div>
          <p>We teach Python and AI online, from Guam. A graduate made this app. Pull the line across to see the code behind it.</p>
          <a href="#courses" className="e-btn">See courses, from $69</a>
        </div>
      </section>
      <Reveal />

      <section className="e-wrap e-work">
        <div className="e-head">
          <h2>Made by people who took our classes</h2>
          <p>Four apps from our 2025 bootcamps, as presented on capstone day, with sample data. Those bootcamps have closed. The 2027 courses are smaller first steps.</p>
        </div>
        <Shot i={0} className="e-left" pic={{ src: "/directions/apps/bluestar-lists.webp", w: 1093, h: 672, sizes: "(min-width: 960px) 760px, 100vw", small: "/directions/apps/bluestar-lists-m.webp" }} />
        <Shot i={1} className="e-full" pic={{ src: "/directions/apps/indecisive.webp", w: 2212, h: 1300, sizes: "(min-width: 1240px) 1200px, 100vw", small: "/directions/apps/indecisive-m.webp" }} />
        <div className="e-pair">
          <Shot i={2} pic={{ src: "/directions/apps/weekly-dish-form.webp", w: 1290, h: 912, sizes: "(min-width: 960px) 680px, 100vw", small: "/directions/apps/weekly-dish-m.webp" }} />
          <Shot i={3} pic={{ src: "/directions/apps/shared-shores-m.webp", w: 1120, h: 1120, sizes: "(min-width: 960px) 480px, 100vw" }} />
        </div>
      </section>

      <section className="e-wrap e-courses" id="courses">
        <h2>Where you’d start</h2>
        <div className="e-table">
          {CHOICES.map(({ who, course, opens, get, help }, i) => (
            <article key={course.title}>
              <div className="e-for">
                <h3>{who}</h3>
                <p><Link href={i === 0 ? "/_directions/e/python" : course.href}>{course.title}</Link>{get}</p>
              </div>
              <p className="e-when"><b>{opens.month.slice(0, 3)} {opens.day}</b><span>{opens.weekday}, {opens.year}</span></p>
              <p className="e-cost" data-tbd={!help || undefined}><b>{"price" in course ? course.price : course.offer}</b>{help ? <span>{help}</span> : null}</p>
              <Link href={course.interestHref} className="e-link">{course.updateLabel}</Link>
            </article>
          ))}
        </div>
        <p className="e-fine">Planned opening dates, Guam time. Enrollment isn’t open yet, and joining the list doesn’t hold a seat.</p>
      </section>

      <section className="e-wrap e-class">
        <div>
          <h2>Eleven people started our first two classes. All eleven finished.</h2>
          <p>When you have a question, Leon and the CSG team answer it.</p>
        </div>
        <Image src="/images/home/cohort1-hybrid-class.webp" alt="A Cohort 1 class with some students in the room and others joining on screen" width={1600} height={1000} sizes="(min-width: 1240px) 1200px, 100vw" quality={78} />
      </section>

      <section className="e-wrap e-teams">
        <Image src="/images/uog-intro-to-ai.webp" alt="University of Guam staff at one of the July 2025 AI workshops" width={1200} height={900} sizes="(min-width: 960px) 480px, 100vw" quality={78} />
        <div>
          <h2>We come to schools and workplaces too</h2>
          <p>We taught two AI workshops for University of Guam staff in July 2025. Tell us about your group and we’ll plan one with you.</p>
          <Link href="/for-teams#partner-inquiry" className="e-link">Ask about a workshop</Link>
        </div>
      </section>
      <Foot cursor="#9d2a2c" />
    </>
  )
}

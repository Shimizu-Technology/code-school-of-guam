import Image from "next/image"
import Link from "next/link"
import { COURSE_YEAR, advancedOpens, everyoneOpens, python } from "@/lib/facts"
import { Join, LIST_NOTE, Stars } from "@/components/site/parts"

const YEARS = [
  { year: "2021", title: "Actualize Coding Bootcamp", text: "I found out about coding bootcamps after I moved to the states. I got my first engineering job before the class was even over. Since then I’ve worked at Spectrio and taught at Actualize." },
  { year: "2024", title: "Code School of Guam starts", text: "When I looked back home, I couldn’t find anything like it. So I started one, where people here could learn with an instructor, practice, and build things they could explain." },
  { year: "2025", title: "Two classes, eleven graduates", text: "Everyone who started Cohorts 1 and 2 finished. In July we also taught two AI workshops for University of Guam staff." },
  { year: "2026", title: "A third class", text: "Cohort 3 began in March, with a full-stack and AI program." },
  { year: String(COURSE_YEAR), title: "Shorter courses, online", text: `Python Fundamentals ${python.openingPrefix.toLowerCase()} ${python.openingDate} (Guam time). AI for Everyone is planned for ${everyoneOpens.month} ${everyoneOpens.day} and Advanced AI for ${advancedOpens.month} ${advancedOpens.day}.` },
] as const

export default function AboutPage() {
  return (
    <div>
      <section className="d-night i-hero i-about">
        <Stars hour={11} />
        <div className="d-wrap">
          <div className="i-lead">
            <p className="d-note"># about</p>
            <h1>“If there’s something I want to build, I can just build it.”</h1>
            <p>I want everyone to feel that. I’m Leon Shimizu. I was born and raised on Guam, and I didn’t know software engineering was something I could do.</p>
          </div>
          <figure>
            <Image src="/images/leon-shimizu.webp" alt="Leon Shimizu" width={500} height={500} priority sizes="(min-width: 960px) 380px, 200px" />
            <figcaption>Leon Shimizu, founder</figcaption>
          </figure>
        </div>
      </section>

      <section className="d-day i-band">
        <div className="d-wrap">
          <ol className="i-years">
            {YEARS.map(({ year, title, text }) => <li key={year}><p className="d-note"># {year}</p><div><h2>{title}</h2><p>{text}</p></div></li>)}
          </ol>
        </div>
      </section>

      <section className="d-day d-sage i-band">
        <div className="d-wrap i-photo">
          <figure>
            <Image src="/images/home/cohort1-graduation-dinner.webp" alt="Cohort 1 graduates with instructors and guests around a restaurant table at their graduation dinner" width={1600} height={1200} quality={75} sizes="(min-width: 960px) 640px, 100vw" />
            <figcaption>Cohort 1 graduation dinner, June 2025</figcaption>
          </figure>
          <div>
            <h2>What two graduates did next</h2>
            <p><b>Alanna</b> signed up the day before class began, unsure she could do it. She kept building her software career and now works at DMR.</p>
            <p><b>Audreana</b> now introduces students at Father Dueñas Memorial School to coding.</p>
            <Link href="/projects" className="d-link">See what graduates built</Link>
          </div>
        </div>
      </section>

      <section className="d-day i-band">
        <div className="d-wrap i-two">
          <div>
            <h2>Shimizu Technology</h2>
            <p>I also lead <a href="https://shimizu-technology.com/">our software company</a>, where we build software for organizations on Guam and beyond. Students get to see how real projects handle users, data and support.</p>
          </div>
          <div>
            <h2>What we don’t promise</h2>
            <p>Some graduates have practiced on real projects. That depends on the work we have and on each person, so finishing a course or a bootcamp doesn’t guarantee a job or an internship.</p>
          </div>
        </div>
      </section>

      <Join hour={17} title="Come learn with us">{LIST_NOTE}</Join>
    </div>
  )
}

import Link from "next/link"
import type { Opening } from "@/lib/facts"
import { COURSE_INTEREST_HREF } from "@/lib/python-offer"

/** The stars from Home's lesson, drawn once (scripts/make_night.py). `hour` turns them, so each page is a different hour of one night. */
export function Stars({ hour, className = "" }: { hour: number; className?: string }) {
  return <div className={`i-stars ${className}`} style={{ ["--hour" as string]: hour }} aria-hidden="true"><i /></div>
}

type Listed = { interestHref: string; updateLabel: string }
/** `get` puts that course's updates link under the fact. */
export interface Fact { label: string; big: React.ReactNode; small?: React.ReactNode; get?: Listed }

/** When, how much, where and what you need, in one strip. */
export function Facts({ facts }: { facts: Fact[] }) {
  return (
    <dl className="i-facts">
      {facts.map(({ label, big, small, get }) => <div key={label}><dt>{label}</dt><dd><b>{big}</b>{small ? <span>{small}</span> : null}{get ? <Link href={get.interestHref} className="d-link">{get.updateLabel}</Link> : null}</dd></div>)}
    </dl>
  )
}

export const openingFact = (opens: Opening): Fact => ({
  label: "Planned opening",
  big: `${opens.month} ${opens.day}, ${opens.year}`,
  small: `${opens.weekday}, Guam time. Start any time after that.`,
})
/** "$229 one time · One written review of the finished project" → the price, then what it includes */
export const priceFact = (course: Listed & { offer: string }): Fact => {
  const [big, small] = course.offer.split(" · ")
  return { label: "Price", big, small, get: course }
}

export interface Question { q: string; a: React.ReactNode; id?: string }

/** Answers stay behind a tap. Works without JavaScript, and find-in-page opens them where the browser can. */
export function Questions({ items }: { items: Question[] }) {
  return (
    <div className="i-questions">
      {items.map(({ q, a, id }) => <details key={q} id={id}><summary>{q}</summary><div>{a}</div></details>)}
    </div>
  )
}

/** The end of a page: one thing to do, under the sky. */
export function Join({ hour, title, children, href = COURSE_INTEREST_HREF, label = "Join the course list" }: { hour: number; title: React.ReactNode; children: React.ReactNode; href?: string; label?: string }) {
  return (
    <section className="d-night i-join" id="interest">
      <Stars hour={hour} />
      <div className="d-wrap">
        <h2>{title}</h2>
        <p>{children}</p>
        <Link href={href} className="d-btn">{label}</Link>
      </div>
    </section>
  )
}
/** What the list does and doesn't do. The same words wherever someone is asked to join. */
export const LIST_NOTE = "Enrollment isn’t open yet. Join the list and we’ll email you dates and enrollment updates. It doesn’t hold a seat."

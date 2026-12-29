import type { Metadata } from "next"
import Link from "next/link"
import { NoticeTry } from "@/components/courses/notice-try"
import { fromFaq } from "@/components/site/faq-answer"
import { Facts, Join, LIST_NOTE, openingFact, priceFact, Questions } from "@/components/site/parts"
import { courseDescription } from "@/lib/course-launch"
import { everyone as course, everyoneOpens } from "@/lib/facts"
import { buildSocialMetadata } from "@/lib/metadata"

export const metadata: Metadata = {
  title: course.displayTitle,
  description: courseDescription(course),
  alternates: { canonical: course.href },
  ...buildSocialMetadata({
    title: `${course.displayTitle} | Code School of Guam`,
    description: courseDescription(course),
    url: course.href,
    card: "ai-for-everyone",
  }),
}

const USES = [
  "Rewriting a message and checking it kept the facts",
  "Explaining a confusing bill",
  "Translating a notice and checking the translation",
  "Checking a claim",
  "Spotting scams",
] as const

export default function AiForEveryonePage() {
  return (
    <div>
      <section className="d-day i-everyone i-hero">
        <div className="d-wrap">
          <div className="i-lead">
            <p className="d-note"># ai for everyone</p>
            <h1>Everyday AI, Checked.</h1>
            <p>{course.audience}. Here’s the first thing you’ll practice.</p>
          </div>
          <NoticeTry />
        </div>
      </section>

      <section className="d-day i-band">
        <div className="d-wrap">
          <Facts facts={[
            openingFact(everyoneOpens),
            priceFact(course.offer),
            { label: "How it runs", big: "Online, self-paced", small: `${course.partsSummary}. Suggested pace: ${course.pace}.` },
            { label: "What you need", big: "No experience", small: "Follow along on screen. You can do the checks on paper." },
          ]} />
        </div>
        <div className="d-wrap i-gap">
          <div className="i-head">
            <h2>Five things you’ll do with AI, and check yourself</h2>
          </div>
          <ul className="i-uses">{USES.map((use) => <li key={use}>{use}</li>)}</ul>
        </div>
      </section>

      <section className="d-day d-sage i-band">
        <div className="d-wrap i-two">
          <div>
            <h2>You finish with a check card, and we write back</h2>
            <p>Fill in a check card on a public or practice example. Turn it in through Hafa Class (formerly CSG Learn), and you get one written reply.</p>
          </div>
          <div>
            <h3>For teachers and senior centers</h3>
            <p>Ask us about versions for teachers and senior centers. Tell us about your group and we’ll share options.</p>
            <Link href="/for-teams#partner-inquiry" className="d-link">Ask about your group</Link>
          </div>
        </div>
      </section>

      <section className="d-day i-band">
        <div className="d-wrap i-asks">
          <h2>Before you join</h2>
          <Questions items={[
            fromFaq("Do I need prior coding experience?"),
            fromFaq("Can I take a course from outside Guam?"),
            { q: "Can my child take it?", a: <p>This course is for adults. For a supervised youth workshop, <Link href="/for-teams">ask us through For Teams</Link>.</p> },
            fromFaq("How long do I have access to course materials?"),
            fromFaq("Is there a refund policy?"),
          ]} />
        </div>
      </section>

      <Join hour={13} title="Get a note when AI for Everyone opens" href={course.interestHref} label={course.updateLabel}>{LIST_NOTE}</Join>
    </div>
  )
}

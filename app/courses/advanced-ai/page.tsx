import type { Metadata } from "next"
import Link from "next/link"
import { QuotesTry } from "@/components/courses/quotes-try"
import { fromFaq } from "@/components/site/faq-answer"
import { Facts, Join, AI_LIST_NOTE, openingFact, Questions } from "@/components/site/parts"
import { courseDescription } from "@/lib/course-launch"
import { ADVANCED_CHECK, ADVANCED_NEEDS, advanced as course, advancedOpens, HOW_IT_RUNS } from "@/lib/facts"
import { buildSocialMetadata } from "@/lib/metadata"

export const metadata: Metadata = {
  title: course.title,
  description: courseDescription(course),
  alternates: { canonical: course.href },
  ...buildSocialMetadata({
    title: `${course.title} | Code School of Guam`,
    description: courseDescription(course),
    url: course.href,
    card: "advanced-ai",
  }),
}

/** The one approved requirements paragraph, a sentence to a line. Every word and space is kept. */
const NEEDS = course.requirements.split(/(?<=\.) /)
/** What you leave with, from the approved promise: "…safely: a spec, an agent run you checked, …" */
const [PROMISE, KEEP] = course.summary.split(/(?<=safely: )/)

export default function AdvancedAiPage() {
  return (
    <div>
      <section className="d-day i-advanced i-hero">
        <div className="d-wrap">
          <div className="i-lead">
            <p className="d-note"># advanced ai</p>
            <h1>Hand one repeating task to AI safely.</h1>
            <p>{course.audience}.</p>
          </div>
          <QuotesTry />
        </div>
      </section>

      <section className="d-day i-band">
        <div className="d-wrap">
          <Facts facts={[
            openingFact(advancedOpens),
            { label: "Price", big: course.offer, small: "The price and enrollment details aren’t posted yet.", get: course },
            { label: "How it runs", big: HOW_IT_RUNS, small: "Start at your own pace after it opens." },
            { label: "What you need", big: ADVANCED_NEEDS.big, small: <a href="#computer">See if yours will work</a> },
          ]} />
        </div>
        <div className="d-wrap i-gap">
          <p className="i-promise">{PROMISE}<strong>{KEEP}</strong></p>
          <p className="i-example">{course.example}</p>
        </div>
      </section>

      <section className="d-night i-band i-computer" id="computer">
        {/* older links, and Home's "Check yours" */}
        <span id="labs" />
        <div className="d-wrap i-two">
          <div>
            <h2>What you need</h2>
            <p>This is the one course that needs a particular computer, because part of it runs offline on your laptop.</p>
            {/* LM Studio's own hardware page, word for word (Settings > Hardware, version 0.4.28). It reads "Incompatible" on a Windows laptop without AVX2. */}
            <div className="i-check">
              <h3>The LM Studio check, for a Windows laptop</h3>
              <ol>
                <li><span>Install <a href="https://lmstudio.ai/download" target="_blank" rel="noopener noreferrer">LM Studio</a>. It’s free.</span></li>
                <li><span>Open its Settings and choose <b>Hardware</b>.</span></li>
                <li><span>Beside <b>CPU</b>, it should say <b>Compatible</b>.</span></li>
                <li><span>Under <b>Memory Capacity</b>, look for at least {ADVANCED_CHECK.memory}. An {ADVANCED_CHECK.memory} laptop can show slightly less.</span></li>
              </ol>
              <p>We haven’t tested Windows laptops with ARM chips yet.</p>
              <p>A Mac doesn’t need the check: any Apple Silicon Mac, {ADVANCED_CHECK.mac[0]}, with {ADVANCED_CHECK.mac[1]}.</p>
            </div>
          </div>
          <p className="i-needs">{NEEDS.map((need, i) => <span key={need}>{need}{i < NEEDS.length - 1 ? " " : ""}</span>)}</p>
        </div>
      </section>

      <section className="d-day i-band">
        <div className="d-wrap i-asks">
          <h2>Before you join</h2>
          <Questions items={[
            { q: "I’m new to chat AI. Is this for me?", a: <p>Not yet. <Link href="/courses/ai-for-everyone">Start with AI for Everyone</Link> to practice everyday tasks and checking answers.</p> },
            { q: "Do I need to know how to code?", a: <p>No. It’s for working adults who already use chat AI, and there’s no coding.</p> },
            fromFaq("Can I take a course from outside Guam?"),
            { q: "Do you teach teams?", a: <p>Yes. In a Workplace AI session, your team picks one repeating task and practices it on safe sample files. <Link href="/for-teams">See workshops for teams</Link>.</p> },
          ]} />
        </div>
      </section>

      <Join hour={19} title="Get a note when Advanced AI opens" href={course.interestHref} label={course.updateLabel}>{AI_LIST_NOTE}</Join>
    </div>
  )
}

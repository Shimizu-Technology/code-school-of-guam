import type { Metadata } from "next"
import Image from "next/image"
import { UnifiedInquiryForm } from "@/components/unified-inquiry-form"
import { EMAIL, PHONE, PHONE_HREF } from "@/lib/facts"
import { buildSocialMetadata } from "@/lib/metadata"
import { UOG_PROOF_SENTENCE } from "@/lib/python-offer"

export const metadata: Metadata = {
  title: "For Teams — Schools, Companies & Community",
  description:
    "Practical coding and AI workshops for Guam schools, employers, and community organizations. All team workshops are scoped by inquiry.",
  alternates: { canonical: "/for-teams" },
  ...buildSocialMetadata({
    title: "For Teams | Code School of Guam",
    description:
      "Practical AI and coding workshops for Guam schools, companies, and community groups — taught live on island.",
    url: "/for-teams",
  }),
}

const FORMATS = [
  {
    title: "Workplace AI session",
    who: "Small businesses, nonprofits and university teams, about 8 to 15 people",
    long: "2–3 hours",
    leave: "Your team picks one repeating task, practices it on safe sample files, checks the results against real sources, and agrees on a step where a person reviews the work.",
  },
  {
    title: "AI for Teachers PD",
    who: "A group of K–12 staff",
    long: "2½–3 hours",
    leave: "Each teacher builds one lesson aid from made-up examples, checks it for mistakes and bias within school rules, and leaves with a clear statement on AI use in class.",
  },
  {
    title: "Parent & guardian night",
    who: "Families, hosted by a school or community group and free for them",
    long: "60–75 minutes",
    leave: "Families leave with a household AI agreement, limits for homework, and a plan for spotting AI scams.",
  },
] as const

export default function ForTeamsPage() {
  return (
    <div>
      <section className="d-day i-hero i-teams">
        <div className="d-wrap">
          <div className="i-lead">
            <p className="d-note"># for teams</p>
            <h1>We’ll teach your group, live.</h1>
            <p>AI and coding workshops for Guam schools, workplaces and community groups, taught by Leon Shimizu and the CSG team.</p>
            <a href="#partner-inquiry" className="d-btn">Ask about a workshop</a>
          </div>
          <figure>
            <Image src="/images/uog-intro-to-ai.webp" alt="University of Guam staff at an AI workshop in July 2025" width={1280} height={960} priority quality={75} sizes="(min-width: 1024px) 620px, 100vw" />
            <figcaption>University of Guam staff, July 2025</figcaption>
          </figure>
        </div>
      </section>

      <section className="d-night i-band">
        <div className="d-wrap">
          <div className="i-head">
            <h2>Three workshops we can shape to your group</h2>
            <p>Every one is live and hands-on, and works within the tools and rules you already have. We quote each one after we hear from you.</p>
          </div>
          <div className="i-formats">
            {FORMATS.map(({ title, who, long, leave }) => (
              <article key={title}>
                <h3>{title}</h3>
                <p className="i-long">{long}</p>
                <p>{leave}</p>
                <p className="i-who">{who}</p>
              </article>
            ))}
          </div>
          <p className="i-fine">In coding workshops, people write and run Python directly in the browser with nothing to install, which helps on locked-down school and office machines.</p>
          <p className="i-fine">You can also ask about AI for Everyone for teachers or a senior center, a coding workshop, or a supervised youth group.</p>
        </div>
      </section>

      <section className="d-day d-sage i-band">
        <div className="d-wrap i-two">
          <h2>Taught to University of Guam staff in July 2025</h2>
          <div>
            <p>{UOG_PROOF_SENTENCE}</p>
            <p>They practiced prompts on office examples, learned how AI tools predict patterns, caught made-up answers, checked results against the original source, and kept private records out of AI.</p>
          </div>
        </div>
      </section>

      <section className="d-day i-band" id="partner-inquiry">
        <div className="d-wrap i-form">
          <div>
            <h2>Tell us what your team needs</h2>
            <p>Roughly how many people, what you’d like them to be able to do, and when. We’ll reply by email.</p>
            <p>Would you rather talk first? Call <a href={PHONE_HREF}>{PHONE}</a> or write to <a href={`mailto:${EMAIL}`}>{EMAIL}</a>.</p>
          </div>
          <div className="i-card">
            <UnifiedInquiryForm defaultMode="partner" />
          </div>
        </div>
      </section>
    </div>
  )
}

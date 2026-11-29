import type { Metadata } from "next"
import Image from "next/image"
import Link from "next/link"
import { ArrowRight, Building2, Code2, GraduationCap, HeartHandshake, Mail, Phone, Users } from "lucide-react"
import { UnifiedInquiryForm } from "@/components/unified-inquiry-form"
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

const WORKSHOP_FORMATS = [
  {
    icon: Building2,
    title: "Workplace AI session",
    format: "Live · 2–3 hours · Small teams (about 8–15 people)",
    pricing: "By inquiry",
    summary:
      "Small-business, nonprofit, and university teams pick one repeating task, rehearse it with safe sample files, check outputs against real sources, and agree on a human review step.",
  },
  {
    icon: GraduationCap,
    title: "AI for Teachers PD",
    format: "Live · 2½–3 hours · School staff group",
    pricing: "By inquiry",
    summary:
      "K–12 educators build one lesson aid using fictional examples, check outputs for accuracy and bias within school rules, and leave with a clear classroom AI-use statement.",
  },
  {
    icon: HeartHandshake,
    title: "Parent & guardian night",
    format: "Live · 60–75 minutes · Host-sponsored (free to families)",
    pricing: "By inquiry",
    summary:
      "Hosted by a school or community group. Families leave with a household AI agreement, acceptable homework boundaries, and a plan for spotting AI scams.",
  },
  {
    icon: Users,
    title: "Youth & older-adult community sessions",
    format: "Live · 60–75 minutes · Host-sponsored",
    pricing: "By inquiry",
    summary:
      "Paced AI literacy for older adults (everyday help plus spotting fake voices and scams) or supervised K–12 school sessions with host oversight and guardian consent.",
  },
  {
    icon: Code2,
    title: "Introductory coding & browser labs",
    format: "Live or structured · Custom schedule",
    pricing: "By inquiry",
    summary:
      "Beginner Python workshops using Hafa Code in the browser with nothing to install, paired with lessons, checkpoints, and project review in CSG Learn.",
  },
] as const

export default function ForTeamsPage() {
  return (
    <div className="bg-[#fbfaf7]">
      <section className="csg-page-hero bg-[#faf7f0] text-slate-950">
        <div className="container mx-auto grid gap-10 px-4 sm:px-8 lg:grid-cols-[1.05fr_0.95fr] lg:items-center lg:gap-14">
          <div>
            <p className="csg-label text-ruby-700">For Teams · Schools, companies &amp; community</p>
            <h1 className="mt-5 max-w-3xl font-serif text-5xl font-semibold leading-[1.02] tracking-[-0.035em] sm:text-6xl">
              Tell us what your team needs.
            </h1>
            <p className="mt-6 max-w-2xl text-lg leading-8 text-slate-600">
              Practical coding and AI workshops for Guam schools, workplaces, and community organizations — taught live by Leon Shimizu and the CSG team.
            </p>
            <div className="mt-8 flex flex-wrap gap-3">
              <a href="#partner-inquiry" className="csg-button">
                Ask about a group workshop <ArrowRight className="h-4 w-4" aria-hidden="true" />
              </a>
              <Link href="/projects" className="csg-button-secondary">
                See student work
              </Link>
            </div>
          </div>

          <figure className="overflow-hidden rounded-xl border border-[#ded7c9] bg-white">
            <Image
              src="/images/uog-intro-to-ai.webp"
              alt="University of Guam staff attending an introductory AI workshop led by Leon Shimizu in July 2025"
              width={1200}
              height={900}
              priority
              quality={70}
              sizes="(min-width: 1024px) 520px, 100vw"
              className="aspect-[16/10] w-full object-cover object-bottom"
            />
            <figcaption className="px-4 py-3 text-xs leading-relaxed text-slate-600">
              Intro to AI for Staff Productivity — University of Guam staff workshop, July 9–10, 2025.
            </figcaption>
          </figure>
        </div>
      </section>

      <section className="border-b border-slate-200 bg-white py-16 md:py-24" aria-labelledby="proof-title">
        <div className="container mx-auto grid gap-10 px-4 sm:px-8 lg:grid-cols-[0.85fr_1.15fr] lg:items-start lg:gap-16">
          <div>
            <p className="csg-label text-ruby-700">Local proof</p>
            <h2 id="proof-title" className="mt-4 font-serif text-4xl font-semibold leading-tight text-slate-950 md:text-5xl">
              Hands-on workshops tested on Guam.
            </h2>
          </div>
          <div className="space-y-5 leading-7 text-slate-700">
            <p className="text-lg text-slate-900">{UOG_PROOF_SENTENCE}</p>
            <p>
              The workshop focused on practical everyday work — explaining how modern AI tools predict patterns, practicing useful prompts with office examples, catching hallucinations, checking outputs against original sources, and keeping private records out of AI inputs.
            </p>
            <div className="grid gap-4 border-t border-[#ded7c9] pt-5 text-sm text-slate-600 sm:grid-cols-2">
              <p>
                <strong className="text-slate-950">Guam schools:</strong> Cohort 1 graduate Audreana Crane teaches introductory coding at Father Dueñas Memorial School.
              </p>
              <p>
                <strong className="text-slate-950">Local software work:</strong> Cohort 1 graduate Alanna Cruz works in software at DMR, and students learn around production systems built by Shimizu Technology.
              </p>
              <p className="sm:col-span-2">
                <strong className="text-slate-950">Structured delivery:</strong> 11 graduates completed Cohorts 1 and 2 in 2025. CSG Learn tracks Cohort 3 onward, and the alumni library launched in September 2026.
              </p>
            </div>
          </div>
        </div>
      </section>

      <section className="border-b border-slate-200 bg-[#f1ede5] py-16 md:py-24" aria-labelledby="formats-title">
        <div className="container mx-auto px-4 sm:px-8">
          <div className="max-w-3xl">
            <p className="csg-label text-ruby-700">Workshop formats</p>
            <h2 id="formats-title" className="mt-4 font-serif text-4xl font-semibold leading-tight text-slate-950 md:text-5xl">
              Scoped to your group, quoted by inquiry.
            </h2>
            <p className="mt-4 text-lg leading-8 text-slate-600">
              Every session is live, hands-on, and tailored to the tools and policies your school or workplace allows. Reach out with your goals and approximate group size for scope and pricing.
            </p>
          </div>

          <div className="mt-12 grid gap-6 md:grid-cols-2 lg:grid-cols-3">
            {WORKSHOP_FORMATS.map(({ icon: Icon, title, format, pricing, summary }) => (
              <article key={title} className="flex flex-col rounded-xl border border-[#ded7c9] bg-white p-7">
                <div className="flex items-center justify-between gap-3">
                  <span className="rounded-full bg-[#f7eeeb] px-3 py-1 text-xs font-bold text-ruby-800">{pricing}</span>
                  <Icon className="h-5 w-5 text-ruby-700" aria-hidden="true" />
                </div>
                <h3 className="mt-4 font-serif text-2xl font-semibold text-slate-950">{title}</h3>
                <p className="mt-1.5 text-xs font-semibold text-slate-500">{format}</p>
                <p className="mt-3 text-sm leading-6 text-slate-600">{summary}</p>
              </article>
            ))}
          </div>
        </div>
      </section>

      <section className="border-b border-slate-200 bg-white py-14 md:py-20">
        <div className="container mx-auto grid gap-8 px-4 sm:px-8 lg:grid-cols-[0.8fr_1.2fr] lg:items-center">
          <div>
            <p className="csg-label text-ruby-700">Tools we teach with</p>
            <h2 className="mt-3 font-serif text-4xl font-semibold leading-tight text-slate-950">
              Built for real practice, not slide decks.
            </h2>
          </div>
          <div className="grid gap-6 sm:grid-cols-2">
            <div className="border-t-2 border-ruby-700 pt-4">
              <h3 className="text-lg font-bold text-slate-950">Browser-first coding (Hafa Code)</h3>
              <p className="mt-2 text-sm leading-6 text-slate-700">
                Participants write and run Python directly in the browser with nothing to install — helpful for locked-down school and office machines.
              </p>
            </div>
            <div className="border-t-2 border-[#c8bfb0] pt-4">
              <h3 className="text-lg font-bold text-slate-950">Lessons and feedback (CSG Learn)</h3>
              <p className="mt-2 text-sm leading-6 text-slate-700">
                For multi-session programs, lessons, practice checkpoints, submissions, and feedback from Guam engineers stay organized in CSG Learn.
              </p>
            </div>
          </div>
        </div>
      </section>

      <section id="partner-inquiry" className="scroll-mt-24 py-16 md:py-24">
        <div className="container mx-auto grid gap-10 px-4 sm:px-8 lg:grid-cols-[0.85fr_1.15fr] lg:gap-16">
          <div>
            <p className="csg-label text-ruby-700">Start a conversation</p>
            <h2 className="mt-4 font-serif text-4xl font-semibold leading-tight text-slate-950 md:text-5xl">
              Tell us what your school or team needs.
            </h2>
            <p className="mt-5 max-w-lg leading-7 text-slate-600">
              Share your organization, approximate group size, goals, and rough timeline. Leon reads every note personally.
            </p>
            <div className="mt-8 space-y-2 border-t border-[#ded7c9] pt-6 text-sm text-slate-700">
              <a
                href="mailto:codeschoolofguam@gmail.com"
                className="flex min-h-11 items-center gap-2.5 font-semibold text-ruby-800 hover:underline"
              >
                <Mail className="h-4 w-4 shrink-0" aria-hidden="true" />
                codeschoolofguam@gmail.com
              </a>
              <a
                href="tel:+16714830219"
                className="flex min-h-11 items-center gap-2.5 font-semibold text-slate-800 hover:text-ruby-800"
              >
                <Phone className="h-4 w-4 shrink-0 text-ruby-700" aria-hidden="true" />
                (671) 483-0219
              </a>
            </div>
          </div>

          <div className="border-t-4 border-ruby-700 bg-white p-6 shadow-[0_18px_50px_rgba(15,23,42,0.08)] sm:p-8">
            <UnifiedInquiryForm defaultMode="partner" />
          </div>
        </div>
      </section>
    </div>
  )
}

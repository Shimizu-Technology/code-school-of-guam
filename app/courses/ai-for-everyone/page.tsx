import type { Metadata } from "next"
import Link from "next/link"
import { ArrowRight, Check, GraduationCap, HeartHandshake, ShieldCheck, Sparkles, Users } from "lucide-react"
import { UnifiedInquiryForm } from "@/components/unified-inquiry-form"
import { buildSocialMetadata } from "@/lib/metadata"
import { UOG_PROOF_SENTENCE } from "@/lib/python-offer"

export const metadata: Metadata = {
  title: "AI for Everyone",
  description:
    "Short live AI classes for adults, older adults, teachers, and kids (only through schools or community hosts). Hands-on practice, always taught in Leon's own voice.",
  alternates: { canonical: "/courses/ai-for-everyone" },
  ...buildSocialMetadata({
    title: "AI for Everyone | Code School of Guam",
    description:
      "Learn how AI works in plain language. Hands-on live classes for adults, older adults, teachers, and kids (through schools or community hosts) — always in Leon's own voice.",
    url: "/courses/ai-for-everyone",
  }),
}

const AUDIENCES = [
  {
    icon: Users,
    tag: "Live class · 90 minutes",
    title: "Adults new to AI",
    body: "Learn what AI is and how it predicts patterns, practice a clear prompt on an everyday task, catch a confident mistake, and verify it against an original source. Leave with a reusable checklist.",
  },
  {
    icon: HeartHandshake,
    tag: "Live class · 60–75 minutes",
    title: "Older adults",
    body: "A calm, paced session with large-print guides and hands-on help. Practice asking everyday questions and learn how to spot AI-written scams, fake voices, and misleading photos.",
  },
  {
    icon: GraduationCap,
    tag: "Live class · 90 minutes",
    title: "Teachers",
    body: "Build one practical teaching aid using safe fictional prompts, check outputs for accuracy and bias, and align classroom use with your school's rules.",
  },
  {
    icon: ShieldCheck,
    tag: "Schools & hosts only",
    title: "Kids and teens",
    body: "Age-appropriate sessions are offered only through schools or community hosts with adult supervision and guardian consent. Younger learners never use individual AI accounts.",
  },
] as const

const HANDS_ON_STEPS = [
  {
    title: "1. Try it on a real task",
    detail: "Start with a clear, everyday example using fictional or public material — no technical jargon and no coding required.",
  },
  {
    title: "2. Catch it being wrong",
    detail: "See why a fluent, confident answer can still be wrong, and learn the warning signs to watch for.",
  },
  {
    title: "3. Check it against a real source",
    detail: "Practice verifying claims against original documents, numbers, or trusted references — and know what private details never belong in a prompt.",
  },
] as const

export default function AiForEveryonePage() {
  return (
    <div className="bg-[#fbfaf7]">
      <section className="csg-page-hero relative overflow-hidden bg-[#faf7f0] text-slate-950">
        <div className="container relative mx-auto grid gap-10 px-4 py-16 sm:px-8 md:py-24 lg:grid-cols-[1.1fr_0.9fr] lg:items-center lg:py-28">
          <div>
            <p className="csg-label text-ruby-700">Code School of Guam · Short live classes</p>
            <h1 className="mt-6 max-w-3xl font-serif text-5xl font-semibold leading-[0.98] tracking-[-0.045em] sm:text-6xl md:text-7xl">
              AI for Everyone.
            </h1>
            <p className="mt-7 max-w-2xl text-lg leading-8 text-slate-600">
              Learn how AI works in plain language. Short live classes for adults, older adults, teachers, and kids (only through schools or community hosts) — always taught in Leon&apos;s own voice.
            </p>
            <div className="mt-8 flex flex-wrap gap-3">
              <a href="#interest" className="csg-button">
                Join the interest list <ArrowRight className="h-4 w-4" aria-hidden="true" />
              </a>
              <Link href="/for-teams" className="csg-button-secondary">
                Host for your school or group
              </Link>
            </div>
            <p className="mt-5 text-sm text-slate-600">
              Public dates and pricing are not open yet. Join the shared interest list to hear when sessions are scheduled.
            </p>
          </div>

          <div className="rounded-2xl border border-[#ded7c9] bg-white p-6 shadow-[0_18px_50px_rgba(15,23,42,0.06)] sm:p-8">
            <div className="flex items-center gap-2.5 text-ruby-700">
              <Sparkles className="h-5 w-5" aria-hidden="true" />
              <p className="csg-label">Hands-on in every class</p>
            </div>
            <div className="mt-5 divide-y divide-slate-200">
              {HANDS_ON_STEPS.map((step) => (
                <div key={step.title} className="py-4 first:pt-0 last:pb-0">
                  <h2 className="text-base font-bold text-slate-950">{step.title}</h2>
                  <p className="mt-1 text-sm leading-6 text-slate-600">{step.detail}</p>
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>

      <section className="border-b border-slate-200 bg-white py-16 md:py-24" aria-labelledby="audiences-title">
        <div className="container mx-auto px-4 sm:px-8">
          <div className="max-w-3xl">
            <p className="csg-label text-ruby-700">Who it&apos;s for</p>
            <h2 id="audiences-title" className="mt-4 font-serif text-4xl font-semibold leading-tight text-slate-950 md:text-5xl">
              Tailored sessions for every age group.
            </h2>
            <p className="mt-4 text-lg leading-8 text-slate-600">
              Every session is live, taught in Leon&apos;s own voice, with practice checkpoints and real feedback. No technical background or prior AI experience is needed.
            </p>
          </div>

          <div className="mt-12 grid gap-6 md:grid-cols-2">
            {AUDIENCES.map(({ icon: Icon, tag, title, body }) => (
              <article key={title} className="rounded-2xl border border-[#ded7c9] bg-[#faf7f0] p-7">
                <div className="flex items-center justify-between gap-3">
                  <span className="csg-label text-ruby-700">{tag}</span>
                  <Icon className="h-5 w-5 text-ruby-700" aria-hidden="true" />
                </div>
                <h3 className="mt-4 font-serif text-3xl font-semibold text-slate-950">{title}</h3>
                <p className="mt-3 leading-7 text-slate-600">{body}</p>
              </article>
            ))}
          </div>
        </div>
      </section>

      <section className="border-b border-slate-200 bg-[#f1ede5] py-14 md:py-20">
        <div className="container mx-auto grid gap-8 px-4 sm:px-8 lg:grid-cols-[0.85fr_1.15fr] lg:items-center">
          <div>
            <p className="csg-label text-ruby-700">Local teaching track record</p>
            <h2 className="mt-3 font-serif text-3xl font-semibold text-slate-950 md:text-4xl">
              Practical, calm, and grounded on Guam.
            </h2>
          </div>
          <div className="space-y-3 text-slate-700">
            <p className="leading-7">{UOG_PROOF_SENTENCE}</p>
            <ul className="space-y-2 text-sm leading-6">
              <li className="flex gap-2.5"><Check className="mt-1 h-4 w-4 shrink-0 text-ruby-700" aria-hidden="true" /> Always taught live in Leon&apos;s own voice with time for questions.</li>
              <li className="flex gap-2.5"><Check className="mt-1 h-4 w-4 shrink-0 text-ruby-700" aria-hidden="true" /> Practice checkpoints and feedback built into every session.</li>
              <li className="flex gap-2.5"><Check className="mt-1 h-4 w-4 shrink-0 text-ruby-700" aria-hidden="true" /> Kids and teens participate only through schools or community hosts with guardian consent.</li>
            </ul>
          </div>
        </div>
      </section>

      <section id="interest" className="csg-dark-band scroll-mt-24 py-16 md:py-24">
        <div className="container mx-auto grid gap-8 px-4 sm:px-8 lg:grid-cols-[0.8fr_1.2fr] lg:gap-14">
          <div className="order-2 lg:order-1">
            <p className="csg-label text-ruby-200">Interest list</p>
            <h2 className="mt-3 font-serif text-4xl font-semibold leading-tight text-white md:text-5xl">
              Hear when AI for Everyone opens.
            </h2>
            <p className="mt-4 max-w-lg leading-7 text-slate-300">
              AI for Everyone is preselected below. Tell us which audience fits you best, or select additional courses if you&apos;d like updates on Python or Advanced AI too.
            </p>
            <p className="mt-4 text-sm leading-6 text-slate-300">
              Planning a workshop for a school, senior center, or workplace?{" "}
              <Link href="/for-teams#partner-inquiry" className="font-bold text-ruby-200 underline underline-offset-4 hover:text-white">
                Use the For Teams form instead
              </Link>
              .
            </p>
          </div>
          <div className="csg-light-surface order-1 border-t-4 border-ruby-600 bg-white p-6 text-slate-950 shadow-[0_24px_60px_-24px_rgba(0,0,0,0.55)] sm:p-8 lg:order-2">
            <UnifiedInquiryForm defaultMode="course" defaultCourses={["AI for Everyone"]} />
          </div>
        </div>
      </section>
    </div>
  )
}

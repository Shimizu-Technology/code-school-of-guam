import type { Metadata } from "next"
import Link from "next/link"
import { ArrowRight, Check, Code2, Cpu, GraduationCap, Sparkles, Users } from "lucide-react"
import { UnifiedInquiryForm } from "@/components/unified-inquiry-form"
import { buildSocialMetadata } from "@/lib/metadata"
import {
  LESSON_FORMAT_SUMMARY,
  PYTHON_STATUS,
  PYTHON_UPDATES_LABEL,
  SITE_PROMISE,
} from "@/lib/python-offer"

export const metadata: Metadata = {
  title: "Courses — Python & AI",
  description: `${SITE_PROMISE} ${PYTHON_STATUS}`,
  alternates: { canonical: "/courses" },
  ...buildSocialMetadata({
    title: "Courses | Code School of Guam",
    description: `${SITE_PROMISE} ${PYTHON_STATUS}`,
    url: "/courses",
  }),
}

const COURSE_LINEUP = [
  {
    icon: Code2,
    tag: "Invitation-only group first · Self-paced coming",
    title: "Python Fundamentals",
    audience: "Adults new to coding · No experience, nothing to install",
    summary:
      "Write Python in your browser with Hafa Code and build an expense-and-budget program that totals expenses, groups them by category, and checks them against a budget.",
    highlights: [
      LESSON_FORMAT_SUMMARY,
      "Practice checkpoints in Hafa Code and feedback from Leon and the CSG team.",
    ],
    href: "/courses/python-fundamentals",
    interestHref: "/courses?course=python#course-interest",
    cta: "See Python Fundamentals",
  },
  {
    icon: Sparkles,
    tag: "Short live classes · Always Leon's own voice",
    title: "AI for Everyone",
    audience: "Adults, older adults, teachers, and kids (only through schools or community hosts)",
    summary:
      "Learn how AI works in plain language. Every session is hands-on: try an everyday task, catch it being wrong, check it against a real source, and learn what to keep private.",
    highlights: [
      "Always taught live in Leon's own voice.",
      "Built-in practice checkpoints and live feedback during class.",
    ],
    href: "/courses/ai-for-everyone",
    interestHref: "/courses?course=ai-for-everyone#course-interest",
    cta: "See AI for Everyone",
  },
  {
    icon: Cpu,
    tag: "4 live labs · Leon on camera",
    title: "Advanced AI",
    audience: "Working adults who already use AI at work",
    summary:
      "Four live labs on how Leon actually works with AI — turning a repeating task into a clear brief, automating repeat work, logging what ran, and pausing for human review.",
    highlights: [
      "Leon on camera in Guam time, demonstrating real workflows with tools like T3, Codex, and Claude.",
      "Practice checkpoints between labs and direct review on your workflow.",
    ],
    href: "/courses/advanced-ai",
    interestHref: "/courses?course=advanced-ai#course-interest",
    cta: "See Advanced AI",
  },
] as const

export default function CoursesPage() {
  return (
    <div className="bg-[#fbfaf7]">
      <section className="csg-page-hero relative overflow-hidden bg-[#faf7f0] text-slate-950">
        <div className="container relative mx-auto grid gap-10 px-4 py-16 sm:px-8 md:py-24 lg:grid-cols-[1.1fr_0.9fr] lg:items-end lg:py-28">
          <div>
            <p className="csg-label text-ruby-700">Code School of Guam · Courses</p>
            <h1 className="mt-6 max-w-3xl font-serif text-5xl font-semibold leading-[0.98] tracking-[-0.045em] sm:text-6xl md:text-7xl">
              Learn practical coding and AI from Guam engineers.
            </h1>
            <p className="mt-7 max-w-2xl text-lg leading-8 text-slate-600">
              Start with a practical task and build from there. Join one interest list for course dates, formats, and enrollment updates.
            </p>
            <div className="mt-8 flex flex-wrap gap-3">
              <a href="#course-interest" className="csg-button">
                {PYTHON_UPDATES_LABEL} <ArrowRight className="h-4 w-4" aria-hidden="true" />
              </a>
              <Link href="/courses/python-fundamentals" className="csg-button-secondary">
                See Python Fundamentals
              </Link>
            </div>
          </div>
          <div className="border-l-2 border-ruby-500 pl-6 text-sm leading-7 text-slate-600 sm:text-base">
            <p>{PYTHON_STATUS} Public enrollment is closed until each course is ready.</p>
          </div>
        </div>
      </section>

      <section className="border-b border-slate-200 bg-white py-16 md:py-24" aria-labelledby="course-lineup-title">
        <div className="container mx-auto px-4 sm:px-8">
          <div className="max-w-3xl">
            <p className="csg-label text-ruby-700">Current lineup</p>
            <h2 id="course-lineup-title" className="mt-4 font-serif text-4xl font-semibold leading-tight text-slate-950 md:text-5xl">
              Three practical courses on one interest list.
            </h2>
            <p className="mt-4 text-lg leading-8 text-slate-600">
              No prices or public checkout yet. Pick the course that fits where you are starting and join the list below.
            </p>
          </div>

          <div className="mt-12 space-y-6">
            {COURSE_LINEUP.map(({ icon: Icon, tag, title, audience, summary, highlights, href, interestHref, cta }) => (
              <article
                key={title}
                className="grid gap-8 rounded-2xl border border-[#ded7c9] bg-[#faf7f0] p-7 sm:p-9 lg:grid-cols-[1.15fr_0.85fr] lg:items-center"
              >
                <div>
                  <div className="flex flex-wrap items-center gap-3">
                    <Icon className="h-5 w-5 text-ruby-700" aria-hidden="true" />
                    <span className="csg-label text-ruby-700">{tag}</span>
                  </div>
                  <h3 className="mt-4 font-serif text-3xl font-semibold text-slate-950 sm:text-4xl">{title}</h3>
                  <p className="mt-2 text-sm font-semibold text-slate-700">{audience}</p>
                  <p className="mt-4 max-w-2xl leading-7 text-slate-600">{summary}</p>
                  <div className="mt-6 flex flex-wrap gap-3">
                    <Link href={href} className="csg-button">
                      {cta} <ArrowRight className="h-4 w-4" aria-hidden="true" />
                    </Link>
                    <Link href={interestHref} className="csg-button-secondary">
                      Join interest list
                    </Link>
                  </div>
                </div>
                <div className="rounded-xl border border-[#ded7c9] bg-white p-6">
                  <p className="csg-label text-slate-500">Format &amp; feedback</p>
                  <ul className="mt-4 space-y-3 text-sm leading-6 text-slate-700">
                    {highlights.map((item) => (
                      <li key={item} className="flex gap-3">
                        <Check className="mt-1 h-4 w-4 shrink-0 text-ruby-700" aria-hidden="true" />
                        <span>{item}</span>
                      </li>
                    ))}
                  </ul>
                </div>
              </article>
            ))}
          </div>
        </div>
      </section>

      <section id="course-interest" className="scroll-mt-24 py-16 md:py-24">
        <div className="container mx-auto grid gap-10 px-4 sm:px-8 lg:grid-cols-[0.8fr_1.2fr] lg:gap-16">
          <div>
            <p className="csg-label text-ruby-700">Shared interest list</p>
            <h2 className="mt-4 font-serif text-4xl font-semibold leading-tight text-slate-950 md:text-5xl">
              Get course updates.
            </h2>
            <p className="mt-5 max-w-lg leading-7 text-slate-600">
              Choose the courses you&apos;re interested in — Python Fundamentals, AI for Everyone, or Advanced AI. We&apos;ll email you when we have dates, pricing, or a class you can join.
            </p>
          </div>
          <div className="border-t-4 border-ruby-700 bg-white p-6 shadow-[0_18px_50px_rgba(15,23,42,0.08)] sm:p-8">
            <UnifiedInquiryForm defaultMode="course" readQueryCourse />
          </div>
        </div>
      </section>

      <section className="csg-dark-band border-t border-white/10 py-16 md:py-24">
        <div className="container mx-auto grid gap-10 px-4 sm:px-8 lg:grid-cols-2 lg:gap-16">
          <div>
            <Users className="h-7 w-7 text-ruby-300" aria-hidden="true" />
            <h2 className="mt-5 font-serif text-3xl font-semibold text-white md:text-4xl">For Teams &amp; Schools</h2>
            <p className="mt-4 leading-7 text-slate-300">
              Planning training for your school, company, or community group? Ask about a live AI or coding workshop tailored to your team.
            </p>
            <Link href="/for-teams" className="mt-5 inline-flex min-h-11 items-center gap-2 font-bold text-ruby-200 underline underline-offset-4 hover:text-white">
              Ask about a group workshop <ArrowRight className="h-4 w-4" aria-hidden="true" />
            </Link>
          </div>
          <div>
            <GraduationCap className="h-7 w-7 text-ruby-300" aria-hidden="true" />
            <h2 className="mt-5 font-serif text-3xl font-semibold text-white md:text-4xl">Bootcamp archive</h2>
            <p className="mt-4 leading-7 text-slate-300">
              The March 2026 bootcamp is closed. See what the cohort covered or ask to hear about a future one.
            </p>
            <Link href="/programs" className="mt-5 inline-flex min-h-11 items-center gap-2 font-bold text-ruby-200 underline underline-offset-4 hover:text-white">
              See the bootcamp archive <ArrowRight className="h-4 w-4" aria-hidden="true" />
            </Link>
          </div>
        </div>
      </section>
    </div>
  )
}

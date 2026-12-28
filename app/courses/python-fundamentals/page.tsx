import type { Metadata } from "next"
import Image from "next/image"
import Link from "next/link"
import { ArrowDown, ArrowRight, ArrowUpRight, Captions, Check, Clock3, Code2, PlayCircle } from "lucide-react"
import { COURSE_LAUNCH, courseDescription } from "@/lib/course-launch"
import { DEFAULT_PYTHON_CODE, HERO_STARTER_KEY } from "@/lib/python-sample"
import { buildHafaCodePythonUrl } from "@/lib/hafa-code-link"
import { buildSocialMetadata } from "@/lib/metadata"
import {
  HAFA_CODE_URL,
  LESSON_FORMAT_SUMMARY,
  PYTHON_AI_VOICE_DISCLOSURE,
  PYTHON_STATUS,
} from "@/lib/python-offer"

const HAFA_CODE_EXPENSE_URL = buildHafaCodePythonUrl(DEFAULT_PYTHON_CODE, {
  title: "Expense summary",
  filename: "expense_summary.py",
  starterKey: HERO_STARTER_KEY,
})

const course = COURSE_LAUNCH.python

export const metadata: Metadata = {
  title: "Python Fundamentals Course",
  description: courseDescription(course),
  alternates: { canonical: "/courses/python-fundamentals" },
  ...buildSocialMetadata({
    title: "Python Fundamentals | Code School of Guam",
    description: courseDescription(course),
    url: "/courses/python-fundamentals",
  }),
}

const courseSteps = [
  {
    number: "01",
    title: "Make a program decide",
    detail: "Each part opens with a real-world use. Run Python in your browser, work with values and variables, and use conditions to check a budget.",
    outcome: "A small budget decision program",
  },
  {
    number: "02",
    title: "Work with several items",
    detail: "Use lists, loops, dictionaries, and functions to group and summarize sample expenses.",
    outcome: "A category summary built with reusable functions",
  },
  {
    number: "03",
    title: "Build and test your expense report",
    detail: "Put everything together to total purchases, group them by category, find the biggest expense, and test edge cases like an empty list or exact budget.",
    outcome: "A working expense report you tested yourself",
  },
  {
    number: "04",
    title: "Ask an AI, then check it",
    detail: "After you submit your project, the closing part has you ask a free AI chatbot to change a small practice program, test what it gave you, fix it, and explain how it works.",
    outcome: "A practice program you tested, fixed, and can explain",
  },
] as const

export default function PythonFundamentalsPage() {
  return (
    <div className="bg-[#fbfaf7]">
      <section className="csg-page-hero relative overflow-hidden bg-[#faf7f0] text-slate-950">
        <div className="container relative mx-auto grid gap-10 px-4 py-16 sm:px-8 md:py-24 lg:grid-cols-[1.1fr_0.9fr] lg:items-center lg:py-28">
          <div>
            <p className="csg-label text-ruby-700">Code School of Guam · Beginner coding course</p>
            <h1 className="mt-6 max-w-3xl font-serif text-5xl font-semibold leading-[0.98] tracking-[-0.045em] sm:text-6xl md:text-7xl">
              Write your first useful Python program.
            </h1>
            <p className="mt-7 max-w-2xl text-lg leading-8 text-slate-600">
              {course.audience}. {course.summary}
            </p>
            <p className="mt-5 text-sm font-semibold leading-6 text-slate-800">{course.opening} (Guam time)<br />{course.offer}</p>
            <div className="mt-6 flex flex-wrap gap-3">
              <Link href={course.interestHref} className="csg-button">
                {course.updateLabel} <ArrowRight className="h-5 w-5" aria-hidden="true" />
              </Link>
              <a href="#course-map" className="csg-button-secondary">
                See what you&apos;ll build <ArrowDown className="h-5 w-5" aria-hidden="true" />
              </a>
            </div>
            <p className="mt-5 text-sm text-slate-600">Start at your own pace after opening. Public enrollment is closed.</p>
          </div>
          <div className="border border-white/15 bg-[#111c2c] p-5 shadow-[8px_8px_0_rgba(128,18,36,0.23)] sm:p-7 sm:shadow-[18px_18px_0_rgba(128,18,36,0.23)]" aria-label="Sample Python expense summary output">
            <div className="flex items-center justify-between border-b border-white/10 pb-4 text-xs text-slate-400">
              <span className="font-mono">expense_summary.py</span>
              <Code2 className="h-4 w-4 text-ruby-300" aria-hidden="true" />
            </div>
            <div className="mt-6 font-mono text-sm leading-8 text-slate-200 sm:text-base">
              <p><span className="text-ruby-300">$</span> python expense_summary.py</p>
              <p className="mt-4 text-white">Total: $118</p>
              <p>Food: $61</p>
              <p>Transport: $48</p>
              <p>Supplies: $9</p>
              <p className="mt-2 text-green-300">Under budget by $2</p>
            </div>
            <div className="mt-7 flex flex-wrap items-center justify-between gap-3 border-t border-white/10 pt-4 text-xs leading-5 text-slate-400">
              <span>This is the expense-and-budget project you&apos;ll build step by step.</span>
              <a
                href={HAFA_CODE_EXPENSE_URL}
                target="_blank"
                rel="noopener noreferrer"
                className="ph-no-capture inline-flex min-h-11 items-center gap-1 font-bold text-[#ffd2cd] underline underline-offset-4 hover:text-white"
              >
                Open in Hafa Code <ArrowUpRight className="h-3.5 w-3.5" aria-hidden="true" />
              </a>
            </div>
          </div>
        </div>
      </section>

      <section className="border-b border-slate-200 bg-white">
        <div className="container mx-auto grid gap-0 px-4 sm:grid-cols-3 sm:px-8">
          {[
            [Clock3, "6–8 minute parts", "12 minutes at most, with captions and adjustable speed"],
            [PlayCircle, "Practice in Hafa Code", "Run Python in your browser with practice checkpoints"],
            [Code2, "One finished project", "Build and explain an expense-and-budget program"],
          ].map(([Icon, title, detail]) => {
            const ItemIcon = Icon as typeof Clock3
            return (
              <div key={String(title)} className="flex gap-4 border-b border-slate-200 py-6 last:border-b-0 sm:border-b-0 sm:border-r sm:px-6 sm:first:pl-0 sm:last:border-r-0">
                <ItemIcon className="mt-1 h-6 w-6 shrink-0 text-ruby-700" aria-hidden="true" />
                <div>
                  <strong className="text-slate-950">{String(title)}</strong>
                  <p className="mt-1 text-sm text-slate-600">{String(detail)}</p>
                </div>
              </div>
            )
          })}
        </div>
      </section>

      <section className="border-b border-slate-200 bg-[#f1ede5] py-16 md:py-24" aria-labelledby="study-options-title">
        <div className="container mx-auto px-4 sm:px-8">
          <div className="grid gap-6 lg:grid-cols-[0.8fr_1.2fr] lg:items-end lg:gap-12">
            <div>
              <p className="csg-label text-ruby-700">Course availability</p>
              <h2 id="study-options-title" className="mt-4 font-serif text-4xl font-semibold leading-tight text-slate-950 md:text-5xl">
                Learn at your own pace.
              </h2>
            </div>
            <p className="max-w-prose leading-7 text-slate-700">
              {PYTHON_STATUS} Join the updates list to hear when public enrollment opens.
            </p>
          </div>
          <div className="mt-10 grid gap-px border border-slate-300 bg-slate-300 md:grid-cols-2">
            <article className="bg-white p-7 sm:p-9">
              <h3 className="font-serif text-3xl font-semibold text-slate-950">Study on your schedule</h3>
              <p className="mt-4 leading-7 text-slate-700">Work through {course.partsSummary}, complete browser exercises in Hafa Code, and track lessons in Hafa Class (formerly CSG Learn). Each part opens with a real-world use.</p>
            </article>
            <article className="bg-[#fbfaf7] p-7 sm:p-9">
              <h3 className="font-serif text-3xl font-semibold text-slate-950">Get one written project review</h3>
              <p className="mt-4 leading-7 text-slate-700">Submit your finished expense report in Hafa Class during your support window for one written review. We’ll share access, support, and refund terms before enrollment opens.</p>
            </article>
          </div>
        </div>
      </section>

      <section id="course-map" className="scroll-mt-24 py-16 md:py-24">
        <div className="container mx-auto px-4 sm:px-8">
          <div className="grid gap-8 lg:grid-cols-[0.8fr_1.2fr] lg:gap-16">
            <div>
              <p className="csg-label text-ruby-700">What you&apos;ll build</p>
              <h2 className="mt-4 font-serif text-4xl font-semibold leading-tight text-slate-950 md:text-5xl">
                The expense-and-budget project, one step at a time.
              </h2>
              <p className="mt-5 max-w-md leading-7 text-slate-600">
                Each lesson teaches one idea, pauses for a practice checkpoint in Hafa Code, and has you check and explain your result before moving on.
              </p>
            </div>
            <div className="divide-y divide-slate-200 border-y border-slate-200">
              {courseSteps.map((step) => (
                <article key={step.number} className="grid gap-2 py-7 sm:grid-cols-[3rem_1fr] sm:gap-6">
                  <span className="csg-label text-ruby-700">{step.number}</span>
                  <div>
                    <h3 className="text-2xl font-bold text-slate-950">{step.title}</h3>
                    <p className="mt-2 leading-7 text-slate-600">{step.detail}</p>
                    <p className="mt-3 text-sm font-bold text-ruby-700">You&apos;ll have: {step.outcome}</p>
                  </div>
                </article>
              ))}
            </div>
          </div>
        </div>
      </section>

      <section className="border-y border-slate-200 bg-white py-16 md:py-24">
        <div className="container mx-auto grid gap-12 px-4 sm:px-8 lg:grid-cols-[0.95fr_1.05fr] lg:items-start">
          <div>
            <p className="csg-label text-ruby-700">Lesson format &amp; tools</p>
            <h2 className="mt-4 font-serif text-4xl font-semibold leading-tight text-slate-950 md:text-5xl">
              Short lessons, browser practice, real feedback.
            </h2>
            <p className="mt-5 max-w-xl leading-7 text-slate-600">
              Lessons and project reviews live in Hafa Class. You write and run Python in{" "}
              <a
                href={HAFA_CODE_URL}
                target="_blank"
                rel="noopener noreferrer"
                className="font-semibold text-ruby-700 underline underline-offset-4 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ruby-700"
              >
                Hafa Code
              </a>{" "}
              with nothing to install.
            </p>

            <div className="mt-8 rounded-xl border border-[#ded7c9] bg-[#faf7f0] p-6">
              <h3 className="font-serif text-2xl font-semibold text-slate-950">How this course is made</h3>
              <p className="mt-3 text-sm leading-6 text-slate-700">{PYTHON_AI_VOICE_DISCLOSURE}</p>
              <p className="mt-2 text-sm leading-6 text-slate-700">The short course intro is in Leon&apos;s real voice.</p>
            </div>
          </div>

          <div className="space-y-0 border-t border-slate-200">
            {[
              [Clock3, "6–8 minute parts (12 minutes at most)", LESSON_FORMAT_SUMMARY],
              [Captions, "Captions and adjustable playback speed", "Every recorded lesson includes word captions and speed controls so you can slow down or review any step."],
              [Code2, "Practice checkpoints in Hafa Code", "Try each new idea right in your browser before moving to the next part. Local setup and GitHub stay optional."],
              [Check, "Feedback from Guam engineers", "Submit your completed project for one written review from Leon and the CSG team."],
            ].map(([Icon, title, detail]) => {
              const ItemIcon = Icon as typeof Clock3
              return (
                <div key={String(title)} className="flex gap-4 border-b border-slate-200 py-5">
                  <ItemIcon className="mt-1 h-5 w-5 shrink-0 text-ruby-700" aria-hidden="true" />
                  <div>
                    <h3 className="font-bold text-slate-950">{String(title)}</h3>
                    <p className="mt-1 text-sm leading-6 text-slate-600">{String(detail)}</p>
                  </div>
                </div>
              )
            })}
            <div className="flex items-center gap-4 pt-6">
              <Image
                src="/images/leon-shimizu.webp"
                alt="Leon Shimizu, founder of Code School of Guam"
                width={64}
                height={64}
                sizes="64px"
                className="h-14 w-14 shrink-0 rounded-lg object-cover object-top"
              />
              <div className="min-w-0 text-sm">
                <p className="font-bold text-slate-950">Built by Leon Shimizu &amp; the CSG team</p>
                <Link href="/about" className="mt-0.5 inline-flex min-h-11 items-center gap-1 font-bold text-ruby-800 underline underline-offset-4">
                  About Code School of Guam <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
                </Link>
              </div>
            </div>
          </div>
        </div>
      </section>

      <section id="interest" className="csg-dark-band scroll-mt-24 py-16 md:py-24">
        <div className="container mx-auto px-4 sm:px-8">
          <h2 className="font-serif text-4xl font-semibold text-white">Get Python updates</h2>
          <p className="mt-4 max-w-lg leading-7 text-slate-300">Join the shared course interest list for dates and enrollment updates.</p>
          <Link href={course.interestHref} className="csg-button mt-6">
            {course.updateLabel} <ArrowRight className="h-5 w-5" aria-hidden="true" />
          </Link>
        </div>
      </section>
    </div>
  )
}

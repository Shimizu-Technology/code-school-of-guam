import type { Metadata } from "next"
import Image from "next/image"
import Link from "next/link"
import { ArrowDown, ArrowRight, ArrowUpRight, Check, Clock3, Code2, PlayCircle, Users } from "lucide-react"
import { PythonInterestForm } from "@/components/python-interest-form"
import { DEFAULT_PYTHON_CODE, HERO_STARTER_KEY } from "@/lib/python-sample"
import { buildHafaCodePythonUrl } from "@/lib/hafa-code-link"
import { buildSocialMetadata } from "@/lib/metadata"
import { PYTHON_STATUS, PYTHON_UPDATES_LABEL } from "@/lib/python-offer"

const HAFA_CODE_EXPENSE_URL = buildHafaCodePythonUrl(DEFAULT_PYTHON_CODE, {
  title: "Expense summary",
  filename: "expense_summary.py",
  starterKey: HERO_STARTER_KEY,
})

export const metadata: Metadata = {
  title: "Python Fundamentals Course",
  description: PYTHON_STATUS,
  alternates: { canonical: "/courses/python-fundamentals" },
  ...buildSocialMetadata({
    title: "Python Fundamentals | Code School of Guam",
    description: PYTHON_STATUS,
    url: "/courses/python-fundamentals",
  }),
}

const courseSteps = [
  { number: "01", title: "Make a program decide", detail: "Run code, work with values, and use conditions to check a budget.", outcome: "A small budget decision program" },
  { number: "02", title: "Work with several items", detail: "Use lists, loops, dictionaries, and functions to summarize expenses.", outcome: "A data summary with reusable functions" },
  { number: "03", title: "Finish and explain it", detail: "Build and test an expense-summary program yourself. Then explore an optional agent-assisted extension and check its work.", outcome: "A working program you can explain and verify" },
]

export default function PythonFundamentalsPage() {
  return (
    <div className="bg-[#fbfaf7]">
      <section className="csg-page-hero relative overflow-hidden bg-[#faf7f0] text-slate-950">

        <div className="container relative mx-auto grid gap-10 px-4 py-16 sm:px-8 md:py-24 lg:grid-cols-[1.1fr_0.9fr] lg:items-center lg:py-28">
          <div>
            <p className="csg-label text-ruby-700">A focused course from Code School of Guam</p>
            <h1 className="mt-6 max-w-3xl font-serif text-5xl font-semibold leading-[0.98] tracking-[-0.045em] sm:text-6xl md:text-7xl">Your first useful Python program starts here.</h1>
            <p className="mt-7 max-w-2xl text-lg leading-8 text-slate-600">Write code in your browser and build an expense-summary program you can explain yourself.</p>
            <div className="mt-8 flex flex-wrap gap-3">
              <a href="#interest" className="inline-flex min-h-12 items-center justify-center gap-2 rounded-md bg-ruby-600 px-6 py-3 font-bold text-white transition hover:bg-ruby-500 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ruby-700">{PYTHON_UPDATES_LABEL} <ArrowRight className="h-5 w-5" aria-hidden="true" /></a>
              <a href="#course-map" className="inline-flex min-h-12 items-center justify-center gap-2 rounded-md border border-slate-300 px-6 py-3 font-bold text-slate-950 transition hover:bg-white focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ruby-700">See what you&apos;ll build <ArrowDown className="h-5 w-5" aria-hidden="true" /></a>
            </div>
            <p className="mt-5 text-sm text-slate-600">{PYTHON_STATUS} Public enrollment is closed.</p>
          </div>
          <div className="border border-white/15 bg-[#111c2c] p-5 shadow-[18px_18px_0_rgba(128,18,36,0.23)] sm:p-7" aria-label="Sample Python expense summary output">
            <div className="flex items-center justify-between border-b border-white/10 pb-4 text-xs text-slate-400"><span className="font-mono">expense_summary.py</span><Code2 className="h-4 w-4 text-ruby-300" aria-hidden="true" /></div>
            <div className="mt-6 font-mono text-sm leading-8 text-slate-200 sm:text-base">
              <p><span className="text-ruby-300">$</span> python expense_summary.py</p>
              <p className="mt-4 text-white">Total: $118</p>
              <p>Food: $61</p><p>Transport: $48</p><p>Supplies: $9</p>
              <p className="mt-2 text-green-300">Under budget by $2</p>
            </div>
            <div className="mt-7 flex flex-wrap items-center justify-between gap-3 border-t border-white/10 pt-4 text-xs leading-5 text-slate-400">
              <span>This is the sample program you&apos;ll build step by step. No prior coding experience required.</span>
              <a
                href={HAFA_CODE_EXPENSE_URL}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex min-h-11 items-center gap-1 font-bold text-[#ffd2cd] underline underline-offset-4 hover:text-white"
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
            [Clock3, "Short lessons", "Practice one idea at a time"],
            [PlayCircle, "Code in your browser", "Run Python in Hafa Code"],
            [Code2, "One finished project", "Build an expense summary in Python"],
          ].map(([Icon, title, detail]) => {
            const ItemIcon = Icon as typeof Clock3
            return <div key={String(title)} className="flex gap-4 border-b border-slate-200 py-6 last:border-b-0 sm:border-b-0 sm:border-r sm:px-6 sm:first:pl-0 sm:last:border-r-0"><ItemIcon className="mt-1 h-6 w-6 shrink-0 text-ruby-700" aria-hidden="true" /><div><strong className="text-slate-950">{String(title)}</strong><p className="mt-1 text-sm text-slate-600">{String(detail)}</p></div></div>
          })}
        </div>
      </section>

      <section className="border-b border-slate-200 bg-[#f1ede5] py-16 md:py-24" aria-labelledby="study-options-title">
        <div className="container mx-auto px-4 sm:px-8">
          <div className="grid gap-6 lg:grid-cols-[0.8fr_1.2fr] lg:items-end lg:gap-12">
            <div>
              <p className="csg-label text-ruby-700">Course availability</p>
              <h2 id="study-options-title" className="mt-4 font-serif text-4xl font-semibold leading-tight text-slate-950 md:text-5xl">An invited group first, then self-paced.</h2>
            </div>
            <p className="max-w-prose leading-7 text-slate-700">Join the updates list to hear when the self-paced course is ready.</p>
          </div>
          <div className="mt-10 grid gap-px border border-slate-300 bg-slate-300 md:grid-cols-2">
            <article className="bg-[#fbfaf7] p-7 sm:p-9">
              <PlayCircle className="h-7 w-7 text-ruby-700" aria-hidden="true" />
              <p className="csg-label mt-5 text-ruby-700">Planned · independent study</p>
              <h3 className="mt-2 font-serif text-3xl font-semibold text-slate-950">Self-paced</h3>
              <p className="mt-4 leading-7 text-slate-700">The self-paced version will let you work through the lessons and build the project on your own schedule.</p>
            </article>
            <article className="bg-white p-7 sm:p-9">
              <Users className="h-7 w-7 text-ruby-700" aria-hidden="true" />
              <p className="csg-label mt-5 text-ruby-700">Invited pilot first</p>
              <h3 className="mt-2 font-serif text-3xl font-semibold text-slate-950">Invitation-only group</h3>
              <p className="mt-4 leading-7 text-slate-700">The first group is for a small number of invited adults.</p>
            </article>
          </div>
        </div>
      </section>

      <section id="course-map" className="scroll-mt-24 py-16 md:py-24">
        <div className="container mx-auto px-4 sm:px-8">
          <div className="grid gap-8 lg:grid-cols-[0.8fr_1.2fr] lg:gap-16">
            <div><p className="csg-label text-ruby-700">The course map</p><h2 className="mt-4 font-serif text-4xl font-semibold leading-tight text-slate-950 md:text-5xl">A clear next step as you learn.</h2><p className="mt-5 max-w-md leading-7 text-slate-600">You&apos;ll predict what code does, run it, make a change, and explain the result. Check your work before moving on.</p></div>
            <div className="divide-y divide-slate-200 border-y border-slate-200">
              {courseSteps.map((step) => <article key={step.number} className="grid gap-2 py-7 sm:grid-cols-[3rem_1fr] sm:gap-6"><span className="csg-label text-ruby-700">{step.number}</span><div><h3 className="text-2xl font-bold text-slate-950">{step.title}</h3><p className="mt-2 leading-7 text-slate-600">{step.detail}</p><p className="mt-3 text-sm font-bold text-ruby-700">You&apos;ll have: {step.outcome}</p></div></article>)}
            </div>
          </div>
        </div>
      </section>

      <section className="border-y border-slate-200 bg-white py-16 md:py-24">
        <div className="container mx-auto grid gap-12 px-4 sm:px-8 lg:grid-cols-[0.9fr_1.1fr] lg:items-start">
          <div>
            <p className="csg-label text-ruby-700">Inside Python Fundamentals</p>
            <h2 className="mt-4 font-serif text-4xl font-semibold leading-tight text-slate-950 md:text-5xl">From the lesson to your code.</h2>
            <p className="mt-5 max-w-xl leading-7 text-slate-600">Lessons live in CSG Learn. You write and run Python in <a href="https://code.shimizu-technology.com/" target="_blank" rel="noopener noreferrer" className="font-semibold text-ruby-700 underline underline-offset-4 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ruby-700">Hafa Code</a>.</p>
            <div className="mt-7 flex items-center gap-4 rounded-xl border border-[#ded7c9] bg-[#faf7f0] p-4">
              <Image
                src="/images/leon-shimizu.webp"
                alt="Leon Shimizu, founder and instructor"
                width={72}
                height={72}
                sizes="72px"
                className="h-16 w-16 shrink-0 rounded-lg object-cover object-top"
              />
              <div className="min-w-0 text-sm">
                <p className="font-bold text-slate-950">Taught by Leon Shimizu</p>
                <p className="mt-0.5 leading-5 text-slate-600">Founder of Code School of Guam &amp; Shimizu Technology. Actualize instructor and software engineer.</p>
                <Link href="/about" className="mt-1 inline-flex min-h-11 items-center gap-1 font-bold text-ruby-800 underline underline-offset-4">
                  About Leon <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
                </Link>
              </div>
            </div>
          </div>
          <div className="space-y-0 border-t border-slate-200">
            {[
              [Clock3, "Short, focused lessons", "Try each idea in a short exercise and check your work."],
              [Code2, "Code in your browser", "Hafa Code is the starting point. Local Python setup and GitHub are optional."],
              [Check, "Build and explain", "Put the ideas together in your own expense-summary program."],
            ].map(([Icon, title, detail]) => {
              const ItemIcon = Icon as typeof Clock3
              return <div key={String(title)} className="flex gap-4 border-b border-slate-200 py-5"><ItemIcon className="mt-1 h-5 w-5 shrink-0 text-ruby-700" aria-hidden="true" /><div><h3 className="font-bold text-slate-950">{String(title)}</h3><p className="mt-1 text-sm leading-6 text-slate-600">{String(detail)}</p></div></div>
            })}
          </div>
        </div>
      </section>

      <section id="interest" className="scroll-mt-24 py-16 md:py-24">
        <div className="container mx-auto grid gap-10 px-4 sm:px-8 lg:grid-cols-[0.85fr_1.15fr] lg:gap-16">
          <div>
            <p className="csg-label text-ruby-700">Course updates</p>
            <h2 className="mt-4 font-serif text-4xl font-semibold leading-tight text-slate-950 md:text-5xl">Hear when self-paced Python is ready.</h2>
            <p className="mt-5 max-w-lg leading-7 text-slate-600">Join the list for news about the self-paced course. Signing up does not reserve a seat in the invitation-only group.</p>
            <ul className="mt-7 space-y-3 text-sm leading-6 text-slate-700">
              <li className="flex gap-3"><Check className="mt-1 h-4 w-4 shrink-0 text-green-700" aria-hidden="true" /> Complete beginners are welcome.</li>
              <li className="flex gap-3"><Check className="mt-1 h-4 w-4 shrink-0 text-green-700" aria-hidden="true" /> Python runs in your browser; no install is required to start.</li>
              <li className="flex gap-3"><Check className="mt-1 h-4 w-4 shrink-0 text-green-700" aria-hidden="true" /> This focused course is separate from the full CSG bootcamp.</li>
            </ul>
          </div>
          <div className="border-t-4 border-ruby-700 bg-white p-6 shadow-[0_18px_50px_rgba(15,23,42,0.08)] sm:p-8">
            <p className="csg-label text-ruby-700">Python Fundamentals updates list</p>
            <h3 className="mt-2 font-serif text-3xl font-semibold text-slate-950">Python Fundamentals updates</h3>
            <p className="mt-3 text-sm leading-6 text-slate-600">We&apos;ll email you with news about the self-paced course.</p>
            <div className="mt-7"><PythonInterestForm /></div>
          </div>
        </div>
      </section>
    </div>
  )
}

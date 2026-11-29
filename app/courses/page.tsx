import type { Metadata } from "next"
import Link from "next/link"
import { ArrowRight, Code2, GraduationCap } from "lucide-react"
import { UnifiedInquiryForm } from "@/components/unified-inquiry-form"
import { buildSocialMetadata } from "@/lib/metadata"
import { PYTHON_STATUS, PYTHON_UPDATES_LABEL } from "@/lib/python-offer"

export const metadata: Metadata = {
  title: "Focused Coding Courses",
  description: PYTHON_STATUS,
  alternates: { canonical: "/courses" },
  ...buildSocialMetadata({
    title: "Focused Coding Courses | Code School of Guam",
    description: PYTHON_STATUS,
    url: "/courses",
  }),
}

export default function CoursesPage() {
  return (
    <div className="bg-[#fbfaf7]">
      <section className="csg-page-hero relative overflow-hidden bg-[#faf7f0] text-slate-950">
        <div className="container relative mx-auto grid gap-10 px-4 py-16 sm:px-8 md:py-24 lg:grid-cols-[1.1fr_0.9fr] lg:items-end lg:py-28">
          <div>
            <p className="csg-label text-ruby-700">Code School of Guam · Focused classes</p>
            <h1 className="mt-6 max-w-3xl font-serif text-5xl font-semibold leading-[0.98] tracking-[-0.045em] sm:text-6xl md:text-7xl">
              Start with one focused class. Build from there.
            </h1>
            <p className="mt-7 max-w-2xl text-lg leading-8 text-slate-600">
              Start with Python Fundamentals, a beginner coding course taught from Guam.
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
            <p>
              {PYTHON_STATUS} Public enrollment is closed.
            </p>
          </div>
        </div>
      </section>

      <section className="border-b border-slate-200 bg-white py-16 md:py-24">
        <div className="container mx-auto grid gap-10 px-4 sm:px-8 lg:grid-cols-[0.7fr_1.3fr] lg:items-center">
          <div>
            <p className="csg-label text-ruby-700">Beginner coding course</p>
            <h2 className="mt-4 font-serif text-4xl font-semibold leading-tight text-slate-950 md:text-5xl">Python Fundamentals</h2>
            <p className="mt-5 leading-7 text-slate-600">
              Start with variables, decisions, loops, and functions. Write and run code in your browser with Hafa Code.
            </p>
          </div>
          <div className="border-t-4 border-ruby-700 bg-[#f4f0e9] p-7 sm:p-9">
            <div className="grid gap-7 sm:grid-cols-2">
              <div>
                <p className="csg-label text-ruby-700">Build</p>
                <p className="mt-2 text-lg font-bold text-slate-950">An expense-summary program you can explain</p>
              </div>
              <div>
                <p className="csg-label text-ruby-700">Availability</p>
                <p className="mt-2 text-lg font-bold text-slate-950">Invitation-only first group</p>
              </div>
            </div>
            <Link
              href="/courses/python-fundamentals"
              className="csg-press mt-8 inline-flex min-h-12 items-center gap-2 rounded-md bg-ruby-700 px-5 py-3 font-bold text-white hover:bg-ruby-600 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ruby-700"
            >
              See what you&apos;ll build <ArrowRight className="h-5 w-5" aria-hidden="true" />
            </Link>
          </div>
        </div>
      </section>

      <section id="course-interest" className="scroll-mt-24 py-16 md:py-24">
        <div className="container mx-auto grid gap-10 px-4 sm:px-8 lg:grid-cols-[0.85fr_1.15fr] lg:gap-16">
          <div>
            <p className="csg-label text-ruby-700">Course &amp; school updates</p>
            <h2 className="mt-4 font-serif text-4xl font-semibold leading-tight text-slate-950 md:text-5xl">
              Get updates or get in touch.
            </h2>
            <p className="mt-5 max-w-lg leading-7 text-slate-600">
              Get updates about Python Fundamentals, ask about a future bootcamp, or contact us about a partnership.
            </p>
          </div>
          <div className="border-t-4 border-ruby-700 bg-white p-6 shadow-[0_18px_50px_rgba(15,23,42,0.08)] sm:p-8">
            <UnifiedInquiryForm defaultMode="course" />
          </div>
        </div>
      </section>

      <section className="border-t border-slate-200 bg-[#f1ede5] py-16 md:py-24">
        <div className="container mx-auto grid gap-10 px-4 sm:px-8 lg:grid-cols-2 lg:gap-16">
          <div>
            <Code2 className="h-7 w-7 text-ruby-700" aria-hidden="true" />
            <h2 className="mt-5 font-serif text-3xl font-semibold text-slate-950 md:text-4xl">Focused courses</h2>
            <p className="mt-4 leading-7 text-slate-700">
              Start with Python Fundamentals and build a working program you can explain.
            </p>
          </div>
          <div>
            <GraduationCap className="h-7 w-7 text-ruby-700" aria-hidden="true" />
            <h2 className="mt-5 font-serif text-3xl font-semibold text-slate-950 md:text-4xl">Bootcamp archive</h2>
            <p className="mt-4 leading-7 text-slate-700">
              The March 2026 bootcamp is closed. See what the cohort covered or ask to hear about a future one.
            </p>
            <Link href="/programs" className="mt-5 inline-flex min-h-11 items-center gap-2 font-bold text-ruby-800 underline underline-offset-4">
              See the bootcamp archive <ArrowRight className="h-4 w-4" aria-hidden="true" />
            </Link>
          </div>
        </div>
      </section>
    </div>
  )
}

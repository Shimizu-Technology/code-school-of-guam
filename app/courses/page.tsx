import type { Metadata } from "next"
import Link from "next/link"
import { ArrowRight, Code2, Cpu, GraduationCap, Sparkles, Users } from "lucide-react"
import { UnifiedInquiryForm } from "@/components/unified-inquiry-form"
import { COURSE_LAUNCH, COURSE_LAUNCH_WINDOW } from "@/lib/course-launch"
import { buildSocialMetadata } from "@/lib/metadata"
import {
  PYTHON_UPDATES_LABEL,
  PYTHON_UPDATES_HREF,
  SITE_PROMISE,
} from "@/lib/python-offer"

export const metadata: Metadata = {
  title: "Courses — Python & AI",
  description: `${SITE_PROMISE} Explore three self-paced courses with planned openings from ${COURSE_LAUNCH_WINDOW}.`,
  alternates: { canonical: "/courses" },
  ...buildSocialMetadata({
    title: "Courses | Code School of Guam",
    description: `${SITE_PROMISE} Explore three self-paced courses with planned openings from ${COURSE_LAUNCH_WINDOW}.`,
    url: "/courses",
  }),
}

const COURSE_LINEUP = [
  { ...COURSE_LAUNCH.python, icon: Code2 },
  { ...COURSE_LAUNCH["ai-for-everyone"], icon: Sparkles },
  { ...COURSE_LAUNCH["advanced-ai"], icon: Cpu },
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
              Start with a practical task and build from there. Join one interest list for dates and enrollment updates.
            </p>
            <div className="mt-8 flex flex-wrap gap-3">
              <Link href={PYTHON_UPDATES_HREF} className="csg-button">
                {PYTHON_UPDATES_LABEL} <ArrowRight className="h-4 w-4" aria-hidden="true" />
              </Link>
              <Link href="/courses/python-fundamentals" className="csg-button-secondary">
                See Python Fundamentals
              </Link>
            </div>
          </div>
          <div className="border-l-2 border-ruby-500 pl-6 text-sm leading-7 text-slate-600 sm:text-base">
            <p>Three self-paced courses are planned for {COURSE_LAUNCH_WINDOW}. Public enrollment is closed.</p>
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
              Pick a course and join the list for dates and enrollment updates.
            </p>
          </div>

          <div className="mt-12 space-y-6">
            {COURSE_LINEUP.map((course) => {
              const { icon: Icon, format, title, audience, summary, opening, offer, href, interestHref, updateLabel } = course
              const subtitle = "subtitle" in course ? course.subtitle : undefined
              return (
                <article
                  key={title}
                  className="grid gap-8 rounded-2xl border border-[#ded7c9] bg-[#faf7f0] p-7 sm:p-9 lg:grid-cols-[1.15fr_0.85fr] lg:items-center"
                >
                  <div>
                    <div className="flex flex-wrap items-center gap-3">
                      <Icon className="h-5 w-5 text-ruby-700" aria-hidden="true" />
                      <span className="csg-label text-ruby-700">{format}</span>
                    </div>
                    <h3 className="mt-4 font-serif text-3xl font-semibold text-slate-950 sm:text-4xl">{title}</h3>
                    {subtitle ? <p className="mt-1 font-serif text-xl font-medium text-ruby-800">“{subtitle}”</p> : null}
                    <p className="mt-2 text-sm font-semibold text-slate-700">{audience}</p>
                    <p className="mt-3 text-sm font-semibold leading-6 text-slate-800">{opening} (Guam time)<br />{offer}</p>
                    <div className="mt-6 flex flex-wrap gap-3">
                      <Link href={interestHref} className="csg-button">
                        {updateLabel} <ArrowRight className="h-4 w-4" aria-hidden="true" />
                      </Link>
                      <Link href={href} className="csg-button-secondary">
                        See {title}
                      </Link>
                    </div>
                  </div>
                  <p className="rounded-xl border border-[#ded7c9] bg-white p-6 leading-7 text-slate-700">{summary}</p>
                </article>
              )
            })}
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
              Choose the courses you&apos;re interested in — Python Fundamentals, AI for Everyone, or Advanced AI. We&apos;ll email you dates and enrollment updates for your selections.
            </p>
          </div>
          <div className="border-t-4 border-ruby-700 bg-white p-6 shadow-[0_18px_50px_rgba(15,23,42,0.08)] sm:p-8">
            <UnifiedInquiryForm defaultMode="course" readQueryCourse showHeading={false} showModePicker={false} />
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

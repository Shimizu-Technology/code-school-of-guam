import type { Metadata } from "next"
import Link from "next/link"
import { ArrowRight } from "lucide-react"
import { COURSE_LAUNCH, courseDescription } from "@/lib/course-launch"
import { buildSocialMetadata } from "@/lib/metadata"

const course = COURSE_LAUNCH["advanced-ai"]

export const metadata: Metadata = {
  title: course.title,
  description: courseDescription(course),
  alternates: { canonical: course.href },
  ...buildSocialMetadata({
    title: `${course.title} | Code School of Guam`,
    description: courseDescription(course),
    url: course.href,
  }),
}

export default function AdvancedAiPage() {
  return (
    <div className="bg-[#fbfaf7]">
      <section className="csg-page-hero relative overflow-hidden bg-[#faf7f0] text-slate-950">
        <div className="container relative mx-auto grid gap-10 px-4 py-16 sm:px-8 md:py-24 lg:grid-cols-[1.1fr_0.9fr] lg:items-center lg:py-28">
          <div>
            <p className="csg-label text-ruby-700">{course.title} · {course.format}</p>
            <h1 className="mt-6 max-w-3xl font-serif text-5xl font-semibold leading-[0.98] tracking-[-0.045em] sm:text-6xl md:text-7xl">
              Hand one repeating task to AI safely.
            </h1>
            <p className="mt-5 text-sm font-semibold leading-6 text-slate-800">{course.opening} (Guam time)<br />{course.offer}</p>
            <Link href={course.interestHref} className="csg-button mt-6">
              {course.updateLabel} <ArrowRight className="h-5 w-5" aria-hidden="true" />
            </Link>
          </div>
          <div className="rounded-2xl border border-[#ded7c9] bg-white p-7 sm:p-9">
            <p className="font-semibold text-slate-950">{course.audience}.</p>
            <p className="mt-4 leading-7 text-slate-700">{course.summary}</p>
            <p className="mt-4 border-t border-[#ece6da] pt-4 text-sm leading-6 text-slate-600">{course.example}</p>
            <p className="mt-4 text-sm leading-6 text-slate-600">Start at your own pace after opening. Public enrollment is closed.</p>
          </div>
        </div>
      </section>

      <section id="labs" className="scroll-mt-24 border-b border-slate-200 bg-white py-16 md:py-24">
        <div className="container mx-auto grid gap-10 px-4 sm:px-8 lg:grid-cols-2 lg:gap-14">
          <div>
            <h2 className="font-serif text-3xl font-semibold text-slate-950">What you need</h2>
            <p className="mt-4 max-w-2xl leading-7 text-slate-700">{course.requirements}</p>
          </div>
          <div className="rounded-2xl border border-[#ded7c9] bg-[#faf7f0] p-7 sm:p-8">
            <h2 className="font-serif text-3xl font-semibold text-slate-950">{course.offer}</h2>
            <p className="mt-4 leading-7 text-slate-700">Pricing and enrollment details are not posted yet. Join the updates list to hear when full course details and enrollment open.</p>
            <p className="mt-5 leading-7 text-slate-700">New to chat AI? <Link href="/courses/ai-for-everyone" className="font-semibold text-ruby-800 underline underline-offset-4">Start with AI for Everyone</Link> to practice everyday tasks and checking answers.</p>
          </div>
        </div>
      </section>

      <section id="interest" className="csg-dark-band scroll-mt-24 py-16 md:py-24">
        <div className="container mx-auto px-4 sm:px-8">
          <h2 className="font-serif text-4xl font-semibold text-white">{course.updateLabel}</h2>
          <p className="mt-4 max-w-lg leading-7 text-slate-300">Join the shared course interest list for dates and enrollment updates.</p>
          <Link href={course.interestHref} className="csg-button mt-6">
            {course.updateLabel} <ArrowRight className="h-5 w-5" aria-hidden="true" />
          </Link>
        </div>
      </section>
    </div>
  )
}

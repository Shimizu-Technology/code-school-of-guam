import type { Metadata } from "next"
import Link from "next/link"
import { ArrowRight } from "lucide-react"
import { COURSE_LAUNCH, courseDescription } from "@/lib/course-launch"
import { buildSocialMetadata } from "@/lib/metadata"

const course = COURSE_LAUNCH["ai-for-everyone"]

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

export default function AiForEveryonePage() {
  return (
    <div className="bg-[#fbfaf7]">
      <section className="csg-page-hero relative overflow-hidden bg-[#faf7f0] text-slate-950">
        <div className="container relative mx-auto grid gap-10 px-4 py-16 sm:px-8 md:py-24 lg:grid-cols-[1.1fr_0.9fr] lg:items-center lg:py-28">
          <div>
            <p className="csg-label text-ruby-700">{course.title} · {course.format}</p>
            <h1 className="mt-6 max-w-3xl font-serif text-5xl font-semibold leading-[0.98] tracking-[-0.045em] sm:text-6xl md:text-7xl">
              Try AI on an everyday task and learn how to check what it gives you.
            </h1>
            <p className="mt-5 text-sm font-semibold leading-6 text-slate-800">{course.opening} (Guam time)<br />{course.offer}</p>
            <Link href={course.interestHref} className="csg-button mt-6">
              {course.updateLabel} <ArrowRight className="h-5 w-5" aria-hidden="true" />
            </Link>
          </div>
          <div className="rounded-2xl border border-[#ded7c9] bg-white p-7 sm:p-9">
            <p className="font-semibold text-slate-950">{course.audience}.</p>
            <p className="mt-4 leading-7 text-slate-700">{course.summary}</p>
            <p className="mt-4 text-sm leading-6 text-slate-600">Start at your own pace after opening. Public enrollment is closed.</p>
          </div>
        </div>
      </section>

      <section className="scroll-mt-24 border-b border-slate-200 bg-white py-16 md:py-24">
        <div className="container mx-auto px-4 sm:px-8">
          <h2 className="font-serif text-4xl font-semibold text-slate-950">Practice with examples you can use at home.</h2>
          <p className="mt-4 max-w-3xl leading-7 text-slate-700">Rewrite a fictional fiesta notice, check a chatbot’s claim against two sources, and practice how to respond to a call or text that rushes you to send money. Take home a fact-check card and steps your family can practice together.</p>
          <div className="mt-10 grid gap-px border border-slate-300 bg-slate-300 md:grid-cols-2">
            <article className="bg-white p-7 sm:p-9">
              <h3 className="font-serif text-3xl font-semibold text-slate-950">Learn at your own pace</h3>
              <p className="mt-4 leading-7 text-slate-700">Watch six captioned videos with Leon on camera and follow along with CSG Learn activities and printable cards. Try two short parts a week for three weeks. You can follow along and do the checks on paper.</p>
              <p className="mt-3 leading-7 text-slate-700">Submit one fact-check card in CSG Learn using a public or practice example. You’ll get one written reply.</p>
            </article>
            <article className="bg-[#fbfaf7] p-7 sm:p-9">
              <h3 className="font-serif text-3xl font-semibold text-slate-950">Teachers and senior centers</h3>
              <p className="mt-4 leading-7 text-slate-700">Ask us about a self-paced teacher edition or a facilitator-led option for senior centers.</p>
              <Link href="/for-teams#partner-inquiry" className="mt-4 inline-flex min-h-11 items-center gap-2 font-semibold text-ruby-800 underline underline-offset-4">Ask us through For Teams <ArrowRight className="h-4 w-4" aria-hidden="true" /></Link>
            </article>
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

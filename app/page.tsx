import type { Metadata } from "next"
import Link from "next/link"
import Image from "next/image"
import { ArrowRight, Code2, Cpu, Sparkles } from "lucide-react"
import "./home.css"
import { COURSE_LAUNCH, COURSE_LAUNCH_WINDOW } from "@/lib/course-launch"
import { buildSocialMetadata } from "@/lib/metadata"
import { HeroEditor } from "@/components/home/hero-editor"
import { PythonCodeStatic } from "@/components/home/python-code-static"
import { PYTHON_EXAMPLES } from "@/lib/python-sample"
import { LearningRoute } from "@/components/home/learning-route"
import { CapstoneClip } from "@/components/home/capstone-clip"
import { OpeningPhoto } from "@/components/home/opening-photo"
import {
  COURSE_INTEREST_HREF,
  PYTHON_STATUS,
  PYTHON_UPDATES_HREF,
  PYTHON_UPDATES_LABEL,
  SITE_PROMISE,
  UOG_PROOF_SENTENCE,
} from "@/lib/python-offer"
import { WeightedHeading } from "@/components/home/weighted-heading"
import { RevealOnScroll } from "@/components/home/reveal-on-scroll"

export const metadata: Metadata = {
  alternates: { canonical: "/" },
  ...buildSocialMetadata({
    title: "Code School of Guam — Practical Coding & AI Courses",
    description: `${SITE_PROMISE} Explore three self-paced courses with planned openings from ${COURSE_LAUNCH_WINDOW}.`,
    url: "https://codeschoolofguam.com",
  }),
}

const HEADLINE_WORDS = ["Where", "Guam"]
const HEADLINE_ACCENT_WORDS = ["learns", "to"]

// Graduate counts come from /projects: Cohort 1 (6) and Cohort 2 (5), both completed in 2025.
const STATS = [["11", "graduates"], ["2", "cohorts"]] as const

const COURSES = [
  { ...COURSE_LAUNCH.python, icon: Code2 },
  { ...COURSE_LAUNCH["ai-for-everyone"], icon: Sparkles },
  { ...COURSE_LAUNCH["advanced-ai"], icon: Cpu },
] as const

const PHOTOS = [
  {
    src: "/images/home/cohort1-graduation-dinner.webp",
    width: 1600,
    height: 1200,
    alt: "Cohort 1 graduates with instructors and guests around a restaurant table at their graduation dinner",
    caption: <>Cohort 1 graduation dinner, June 2025</>,
    className: "home-ph-a",
    sizes: "(min-width: 1400px) 760px, (min-width: 900px) 55vw, 100vw",
  },
  {
    src: "/images/home/mini-capstone-demo.webp",
    width: 1600,
    height: 743,
    alt: "A student points at his app on a large TV while classmates watch from the table",
    caption: <><b>Presenting their work</b> · Mini-capstone demo</>,
    className: "home-ph-b",
    sizes: "(min-width: 1400px) 570px, (min-width: 900px) 42vw, 100vw",
  },
  {
    src: "/images/home/cohort2-working-session.webp",
    width: 1600,
    height: 1000,
    alt: "An instructor leans in to help a student at a laptop while classmates work around the table",
    caption: <><b>Working session</b> · Cohort 2 in-person class</>,
    className: "home-ph-c",
    sizes: "(min-width: 1400px) 570px, (min-width: 900px) 42vw, 100vw",
  },
]

const QUICK_FAQS = [
  {
    q: "Do I need experience or to install anything?",
    a: "No prior coding experience is needed for Python Fundamentals or AI for Everyone. Python runs right in your browser in Hafa Code — nothing to install.",
  },
  {
    q: "Can I enroll right now?",
    a: "Public enrollment is closed. Join the interest list for dates and enrollment updates.",
  },
  {
    q: "How are lessons structured?",
    a: "Python Fundamentals includes 13 short captioned videos (6–8 minutes each, 12 minutes at most), a short intro from Leon, and one written review of your finished project. AI for Everyone has eight short captioned parts with Leon on camera, a free intro, printable cards, and one written reply to a finished check card.",
  },
  {
    q: "Can my school or company book a workshop?",
    a: "Yes. Visit For Teams to tell us what your school, workplace, or community group needs. All team workshops are scoped by inquiry.",
  },
] as const

export default function HomePage() {
  return (
    <div id="home" className="home bg-[#faf7f0]">
      <RevealOnScroll rootId="home" />

      <section className="home-hero border-b border-[#ded7c9]" aria-labelledby="home-title">
        <div className="container mx-auto grid gap-10 px-4 py-10 sm:px-8 md:py-14 lg:grid-cols-[1.02fr_1.08fr] lg:items-center lg:gap-12 lg:py-16">
          <div className="min-w-0">
            <p className="csg-label home-fade text-ruby-700" style={{ ["--i" as string]: 0 }}>
              Code School of Guam
            </p>
            <h1 id="home-title" className="home-title">
              {HEADLINE_WORDS.map((word, i) => (
                <span key={`${word}-${i}`}>
                  <span className="home-w">
                    <span className="home-wi" style={{ ["--i" as string]: i }}>
                      {word}
                    </span>
                  </span>{" "}
                </span>
              ))}
              <em>
                {HEADLINE_ACCENT_WORDS.map((word, i) => (
                  <span key={`${word}-${i}`}>
                    <span className="home-w">
                      <span className="home-wi" style={{ ["--i" as string]: HEADLINE_WORDS.length + i }}>
                        {word}
                      </span>
                    </span>{" "}
                  </span>
                ))}
                <span className="home-w home-w-open">
                  <span
                    className="home-wi home-accent-end"
                    style={{ ["--i" as string]: HEADLINE_WORDS.length + HEADLINE_ACCENT_WORDS.length }}
                  >
                    code.
                    <svg className="home-underline" viewBox="0 0 300 24" preserveAspectRatio="none" aria-hidden="true" focusable="false">
                      <path pathLength={1} d="M4 16 C 60 6, 120 4, 180 9 S 270 18, 296 8" />
                    </svg>
                  </span>
                </span>
              </em>
            </h1>
            <p className="home-fade mt-6 max-w-[34rem] text-lg leading-8 text-slate-600" style={{ ["--i" as string]: 1 }}>
              Learn real skills. Build real projects. Put coding and AI to work.
            </p>
            <div className="home-fade mt-7 flex flex-wrap gap-3" style={{ ["--i" as string]: 2 }}>
              <Link href="/courses" className="csg-button home-arrow">
                Explore courses <ArrowRight className="h-4 w-4" aria-hidden="true" />
              </Link>
              <Link href={PYTHON_UPDATES_HREF} className="csg-button-secondary">
                {PYTHON_UPDATES_LABEL}
              </Link>
            </div>
            <p className="home-fade mt-4 max-w-lg text-sm leading-6 text-slate-600" style={{ ["--i" as string]: 3 }}>
              Try it right now: <strong>change one number and press Run</strong>. Python runs live in your browser.
            </p>
          </div>
          <HeroEditor
            staticExamples={Object.fromEntries(
              PYTHON_EXAMPLES.map((example) => [
                example.filename,
                <PythonCodeStatic key={example.filename} code={example.code} />,
              ]),
            )}
          />
        </div>
        <div className="border-t border-[#ded7c9]">
          <div className="container mx-auto flex flex-wrap gap-x-6 gap-y-1 px-4 py-4 text-sm leading-6 text-slate-600 sm:px-8">
            <strong className="text-ruby-800">Current status</strong>
            <span>Python Fundamentals · {PYTHON_STATUS}</span>
          </div>
        </div>
      </section>

      <section id="courses" className="home-section border-b border-[#ded7c9] bg-[#fffdf8]" aria-labelledby="home-courses-title">
        <div className="container mx-auto px-4 sm:px-8">
          <div className="home-split">
            <div>
              <p className="csg-label text-ruby-700">Courses</p>
              <h2 id="home-courses-title" className="home-h2" data-reveal>
                Learn Python and AI with Code School of Guam.
              </h2>
            </div>
            <div data-reveal>
              <p className="text-lg leading-8 text-slate-600">
                Start with a practical task and build from there. These three self-paced courses are planned for {COURSE_LAUNCH_WINDOW}. Join the interest list for updates on the courses you choose.
              </p>
              <Link href={COURSE_INTEREST_HREF} className="mt-3 inline-flex min-h-11 items-center gap-2 font-bold text-ruby-800 underline underline-offset-4">
                Join the interest list <ArrowRight className="h-4 w-4" aria-hidden="true" />
              </Link>
            </div>
          </div>

          <div className="mt-12 grid gap-6 lg:grid-cols-3">
            {COURSES.map((course) => {
              const { icon: Icon, format, title, opening, offer, audience, summary, href, interestHref, updateLabel } = course
              const subtitle = "subtitle" in course ? course.subtitle : undefined
              return (
                <article
                  key={title}
                  className="flex flex-col rounded-2xl border border-[#ded7c9] bg-[#faf7f0] p-7"
                >
                  <div className="flex items-center justify-between gap-3">
                    <span className="rounded-full bg-[#f7eeeb] px-3 py-1 text-xs font-bold text-ruby-800">
                      {format}
                    </span>
                    <Icon className="h-5 w-5 shrink-0 text-ruby-700" aria-hidden="true" />
                  </div>
                  <h3 className="mt-5 font-serif text-3xl font-medium text-slate-950">{title}</h3>
                  {subtitle ? <p className="mt-1 font-serif text-lg font-medium text-ruby-800">“{subtitle}”</p> : null}
                  <p className="mt-2 text-sm font-semibold leading-6 text-slate-800">{opening} (Guam time)<br />{offer}</p>
                  <p className="mt-3 text-sm leading-6 text-slate-700">{summary}</p>
                  <p className="mt-3 text-sm leading-6 text-slate-600">{audience}</p>
                  <Link
                    href={interestHref}
                    className="mt-auto inline-flex min-h-11 items-center gap-2 pt-5 text-sm font-bold text-ruby-800 underline underline-offset-4 hover:text-ruby-700"
                  >
                    {updateLabel} <ArrowRight className="h-4 w-4" aria-hidden="true" />
                  </Link>
                  <Link href={href} className="inline-flex min-h-11 items-center text-sm font-semibold text-slate-700 underline underline-offset-4">See {title}</Link>
                </article>
              )
            })}
          </div>

          <div className="mt-8 flex flex-wrap items-center justify-between gap-4 rounded-xl border border-[#ded7c9] bg-[#faf7f0] px-6 py-4 text-sm text-slate-700">
            <span>Planning training for your school, team, or community group?</span>
            <Link href="/for-teams#partner-inquiry" className="inline-flex min-h-11 items-center gap-2 font-bold text-ruby-800 underline underline-offset-4">
              Ask about a group workshop <ArrowRight className="h-4 w-4" aria-hidden="true" />
            </Link>
          </div>
        </div>
      </section>

      <section id="path" className="home-section" aria-labelledby="home-path-title">
        <div className="container mx-auto px-4 sm:px-8">
          <div className="max-w-3xl">
            <p className="csg-label text-ruby-700">How it works</p>
            <h2 id="home-path-title" className="home-h2" data-reveal>
              Hafa Class, Hafa Code, and real review.
            </h2>
            <p className="home-lead" data-reveal>
              Lessons and feedback live in Hafa Class (formerly CSG Learn), practice runs in Hafa Code in your browser, and real review comes from Guam engineers.
            </p>
          </div>
          <LearningRoute />
        </div>
      </section>

      <section id="work" className="home-section border-y border-[#ded7c9] bg-[#fffdf8]" aria-labelledby="home-work-title">
        <div className="container mx-auto px-4 sm:px-8">
          <div className="home-split">
            <div>
              <p className="csg-label text-ruby-700">Local proof</p>
              <h2 id="home-work-title" className="home-h2" data-reveal>
                See what Guam learners built.
              </h2>
            </div>
            <div data-reveal>
              <p className="text-lg leading-8 text-slate-600">
                Graduates present their own applications and explain the decisions behind them: capstones, an alumni team project, and the production systems students learn around.
              </p>
              <Link href="/projects" className="mt-3 inline-flex min-h-11 items-center gap-2 font-bold text-ruby-800 underline underline-offset-4">
                Watch capstone presentations <ArrowRight className="h-4 w-4" aria-hidden="true" />
              </Link>
            </div>
          </div>

          <div className="home-photos">
            {PHOTOS.map((photo) => (
              <figure key={photo.src} className={`home-ph ${photo.className}`}>
                <Image src={photo.src} alt={photo.alt} width={photo.width} height={photo.height} sizes={photo.sizes} quality={70} loading="eager" />
                <figcaption>{photo.caption}</figcaption>
              </figure>
            ))}
          </div>

          <div className="home-live">
            <CapstoneClip />
            <div>
              <p className="csg-label text-ruby-700">Graduates teaching</p>
              <p className="home-teach">
                Audreana, a Cohort 1 graduate, now teaches a beginner version of the course at Father Dueñas Memorial School.
              </p>
            </div>
          </div>

          <dl className="home-stats">
            {STATS.map(([value, label]) => (
              <div key={label}>
                <dt>{label}</dt>
                <dd>{value}</dd>
              </div>
            ))}
          </dl>
          <p className="mt-4 max-w-[52rem] text-[13px] leading-6 text-slate-600">
            Graduates from the first two cohorts, which finished in 2025. {UOG_PROOF_SENTENCE}
          </p>
        </div>
      </section>

      <OpeningPhoto />

      <section id="partners" className="home-section csg-dark-band border-t border-white/10" aria-labelledby="home-partners-title">
        <div className="container mx-auto grid gap-10 px-4 sm:px-8 lg:grid-cols-[1.05fr_0.95fr] lg:items-center lg:gap-14">
          <div data-reveal>
            <p className="csg-label text-ruby-200">For Teams · Schools &amp; companies</p>
            <h2 id="home-partners-title" className="home-h2">
              Tell us what your team needs.
            </h2>
            <p className="mt-5 text-lg leading-8 text-slate-300">
              {UOG_PROOF_SENTENCE} We run practical AI and introductory coding workshops for Guam schools, workplaces, and community organizations.
            </p>
            <p className="mt-4 text-sm leading-6 text-slate-300">
              Workplace AI sessions, AI for Teachers PD, and Parent &amp; guardian nights are all scoped and quoted by inquiry.
            </p>
            <div className="mt-7 flex flex-wrap gap-3">
              <Link href="/for-teams" className="csg-button home-arrow">
                Explore For Teams <ArrowRight className="h-4 w-4" aria-hidden="true" />
              </Link>
              <Link href="/for-teams#partner-inquiry" className="csg-button-secondary-dark">
                Ask about a group workshop
              </Link>
            </div>
          </div>

          <figure className="overflow-hidden rounded-2xl border border-white/15 bg-[#111822] shadow-[0_24px_60px_-30px_rgba(0,0,0,0.65)]">
            <Image
              src="/images/uog-intro-to-ai.webp"
              alt="University of Guam staff attending an introductory AI workshop led by Leon Shimizu in July 2025"
              width={1200}
              height={900}
              quality={70}
              sizes="(min-width: 1024px) 520px, 100vw"
              className="aspect-[16/10] w-full object-cover object-bottom"
            />
            <figcaption className="px-4 py-3 text-xs leading-relaxed text-slate-300">
              Intro to AI for Staff Productivity — University of Guam staff workshop, July 9–10, 2025.
            </figcaption>
          </figure>
        </div>
      </section>

      <section id="home-faq" className="border-t border-[#ded7c9] bg-[#faf7f0] py-16 md:py-20" aria-labelledby="home-faq-title">
        <div className="container mx-auto px-4 sm:px-8">
          <div className="flex flex-wrap items-end justify-between gap-4">
            <div>
              <p className="csg-label text-ruby-700">Common questions</p>
              <h2 id="home-faq-title" className="mt-3 font-serif text-4xl font-medium text-slate-950 md:text-5xl">
                Quick answers before you sign up.
              </h2>
            </div>
            <Link href="/faq" className="inline-flex min-h-11 items-center gap-2 text-sm font-bold text-ruby-800 underline underline-offset-4">
              Read all FAQs <ArrowRight className="h-4 w-4" aria-hidden="true" />
            </Link>
          </div>
          <dl className="mt-10 grid gap-6 md:grid-cols-2">
            {QUICK_FAQS.map((item) => (
              <div key={item.q} className="rounded-xl border border-[#ded7c9] bg-[#fffdf8] p-6">
                <dt className="font-bold text-slate-950">{item.q}</dt>
                <dd className="mt-2 text-sm leading-6 text-slate-600">{item.a}</dd>
              </div>
            ))}
          </dl>
        </div>
      </section>

      <section id="start" className="home-cta" aria-labelledby="home-cta-title">
        <div className="container mx-auto px-4 sm:px-8">
          <p className="csg-label text-ruby-200">Next step</p>
          <WeightedHeading id="home-cta-title" text="Start with one useful skill." />
          <p className="mt-6 max-w-[40rem] text-[17px] leading-7 text-slate-300">
            Join the course interest list for Python Fundamentals, AI for Everyone, or Advanced AI. We&apos;ll email you dates and enrollment updates for the courses you pick.
          </p>
          <div className="mt-8 flex flex-wrap gap-3">
            <Link href={PYTHON_UPDATES_HREF} className="csg-button home-arrow">
              {PYTHON_UPDATES_LABEL} <ArrowRight className="h-4 w-4" aria-hidden="true" />
            </Link>
            <Link href={COURSE_INTEREST_HREF} className="csg-button-secondary-dark">
              Join the course list
            </Link>
          </div>
          <p className="home-prompt" aria-hidden="true">
            <b>$</b> python expense_summary.py <span className="home-caret home-caret-cta" />
          </p>
        </div>
      </section>
    </div>
  )
}

import Link from "next/link"
import { ArrowRight, Code2, GraduationCap, Layers3, Users } from "lucide-react"

const differentiators = [
  { icon: Layers3, title: "Connected projects", copy: "The curriculum connected frontend, backend, databases, and AI in projects that grew in scope." },
  { icon: Code2, title: "Repeated practice and review", copy: "The program built in repeated practice, instructor feedback, and revisions as projects grew larger." },
  { icon: Users, title: "A staffed cohort", copy: "The cohort was structured for students to work together and present their projects." },
]

export default function ProgramsPage() {
  return (
    <div className="bg-[#fbfaf7]">
      <section className="csg-page-hero relative overflow-hidden bg-[#faf7f0] text-slate-950">

        <div className="container relative mx-auto grid gap-10 px-4 py-16 sm:px-8 md:py-24 lg:grid-cols-[1.1fr_0.9fr] lg:items-end lg:py-28">
          <div>
            <p className="csg-label text-ruby-700">Bootcamp archive</p>
            <h1 className="mt-6 max-w-3xl font-serif text-5xl font-semibold leading-[0.98] tracking-[-0.045em] sm:text-6xl md:text-7xl">The March 2026 full-stack bootcamp.</h1>
            <p className="mt-7 max-w-2xl text-lg leading-8 text-slate-600">This archive covers the curriculum, original schedule, and tuition for the March 2026 full-stack and AI bootcamp.</p>
            <div className="mt-8 flex flex-wrap gap-3">
              <Link href="/courses" className="csg-button">Explore focused courses <ArrowRight className="h-5 w-5" aria-hidden="true" /></Link>
              <Link href="/curriculum" className="csg-button-secondary">Bootcamp curriculum</Link>
              <Link href="/interest" className="csg-button-secondary">Ask about a future bootcamp</Link>
            </div>
          </div>
          <aside className="rounded-xl border border-[#ded7c9] border-l-4 border-l-ruby-700 bg-white p-6 sm:p-8">
            <p className="csg-label text-ruby-700">Enrollment status</p>
            <h2 className="mt-3 font-serif text-3xl font-semibold">The March 2026 cohort is closed to new students.</h2>
            <p className="mt-4 leading-7 text-slate-600">Cohort 3 began March 2, 2026. The school has not announced a future cohort.</p>
          </aside>
        </div>
      </section>

      <section className="border-b border-slate-200 bg-white py-16 md:py-24">
        <div className="container mx-auto px-4 sm:px-8">
          <div className="max-w-3xl"><p className="csg-label text-ruby-700">How the bootcamp worked</p><h2 className="mt-4 font-serif text-4xl font-semibold leading-tight text-slate-950 md:text-5xl">More than a collection of short courses.</h2><p className="mt-5 text-lg leading-8 text-slate-600">The curriculum called for students to build, explain, revise, and deploy software as the projects grew more demanding.</p></div>
          <div className="mt-12 grid gap-8 border-t border-slate-200 pt-8 md:grid-cols-3">
            {differentiators.map(({ icon: Icon, title, copy }) => <div key={title} className="border-l-2 border-ruby-700 pl-5"><Icon className="h-6 w-6 text-ruby-700" aria-hidden="true" /><h3 className="mt-4 text-xl font-bold text-slate-950">{title}</h3><p className="mt-3 leading-7 text-slate-600">{copy}</p></div>)}
          </div>
        </div>
      </section>

      <section className="py-16 md:py-24">
        <div className="container mx-auto grid gap-10 px-4 sm:px-8 lg:grid-cols-[0.75fr_1.25fr] lg:gap-16">
          <div><GraduationCap className="h-7 w-7 text-ruby-700" aria-hidden="true" /><p className="csg-label mt-5 text-ruby-700">The March 2026 cohort</p><h2 className="mt-3 font-serif text-4xl font-semibold text-slate-950 md:text-5xl">How the March program was planned.</h2></div>
          <div className="divide-y divide-slate-200 border-y border-slate-200 text-slate-700">
            <div className="grid gap-2 py-6 sm:grid-cols-[10rem_1fr]"><strong className="text-slate-950">Original schedule</strong><p>Under six months, including prework and the live program. Enrolled learners now follow individual completion or restart schedules.</p></div>
            <div className="grid gap-2 py-6 sm:grid-cols-[10rem_1fr]"><strong className="text-slate-950">Teaching</strong><p>Live Zoom instruction, structured online practice, and individual support.</p></div>
            <div className="grid gap-2 py-6 sm:grid-cols-[10rem_1fr]"><strong className="text-slate-950">Subjects</strong><p>Programming fundamentals, Ruby and Rails, frontend development, databases, Python, and AI engineering.</p></div>
            <div className="grid gap-2 py-6 sm:grid-cols-[10rem_1fr]"><strong className="text-slate-950">Historical tuition</strong><p>$7,500 for the March 2026 cohort.</p></div>
          </div>
        </div>
      </section>

      <section className="bg-[#0b1220] py-16 text-white md:py-20">
        <div className="container mx-auto grid gap-8 px-4 sm:px-8 lg:grid-cols-[1fr_auto] lg:items-center">
          <div><p className="csg-label text-ruby-300">Find your starting point</p><h2 className="mt-3 font-serif text-4xl font-semibold md:text-5xl">Interested in a future bootcamp?</h2><p className="mt-4 max-w-2xl leading-7 text-slate-300">Join the updates list to hear if we schedule another cohort.</p></div>
          <div className="flex flex-col gap-3 sm:flex-row"><Link href="/interest" className="inline-flex min-h-12 items-center justify-center gap-2 rounded-md bg-ruby-600 px-6 py-3 font-bold text-white hover:bg-ruby-500">Bootcamp updates <ArrowRight className="h-4 w-4" aria-hidden="true" /></Link><Link href="/courses" className="inline-flex min-h-12 items-center justify-center rounded-md border border-white/20 px-6 py-3 font-bold text-white hover:bg-white/10">Focused courses</Link></div>
        </div>
      </section>
    </div>
  )
}

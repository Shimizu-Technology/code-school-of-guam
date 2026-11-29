import type { Metadata } from "next"
import Link from "next/link"
import { ArrowRight, Check, Cpu, ShieldCheck, Video, Workflow } from "lucide-react"
import { UnifiedInquiryForm } from "@/components/unified-inquiry-form"
import { buildSocialMetadata } from "@/lib/metadata"

export const metadata: Metadata = {
  title: "Advanced AI — Practical AI Workflows",
  description:
    "Four live labs with Leon Shimizu on camera showing how he actually works with AI tools like T3, Codex, and Claude to automate repeat work with human review.",
  alternates: { canonical: "/courses/advanced-ai" },
  ...buildSocialMetadata({
    title: "Advanced AI | Code School of Guam",
    description:
      "Four live labs on how Leon actually works with AI: clear briefs, background automation, logs, and human review.",
    url: "/courses/advanced-ai",
  }),
}

const LABS = [
  {
    number: "Lab 01",
    title: "Turn messy notes into a clear brief",
    detail: "Break a repeating task into clear inputs, an output format, and a checklist you can verify every time using safe sample files.",
    outcome: "A repeatable task brief and verification checklist",
  },
  {
    number: "Lab 02",
    title: "Work from a folder and check the output",
    detail: "Watch Leon's actual workflow with tools like T3, Codex, and Claude on a small folder of fictional files, then verify every summary and edit.",
    outcome: "A verified multi-file assistant workflow",
  },
  {
    number: "Lab 03",
    title: "Run background work with guardrails",
    detail: "Schedule a recurring task on approved sample inputs — set timeouts, inspect its run log, and know how to stop or pause it cleanly.",
    outcome: "A scheduled background job with logging",
  },
  {
    number: "Lab 04",
    title: "Catch failures and keep humans in charge",
    detail: "Test missing inputs and wrong outputs, add a human review step before anything is sent or changed, and adapt the pattern to a second task.",
    outcome: "A reviewed workflow ready to adapt to your work",
  },
] as const

export default function AdvancedAiPage() {
  return (
    <div className="bg-[#fbfaf7]">
      <section className="csg-page-hero relative overflow-hidden bg-[#faf7f0] text-slate-950">
        <div className="container relative mx-auto grid gap-10 px-4 py-16 sm:px-8 md:py-24 lg:grid-cols-[1.1fr_0.9fr] lg:items-center lg:py-28">
          <div>
            <p className="csg-label text-ruby-700">Code School of Guam · 4 live labs</p>
            <h1 className="mt-6 max-w-3xl font-serif text-5xl font-semibold leading-[0.98] tracking-[-0.045em] sm:text-6xl md:text-7xl">
              Advanced AI: Practical AI Workflows.
            </h1>
            <p className="mt-7 max-w-2xl text-lg leading-8 text-slate-600">
              Four live labs on how Leon actually works with AI. Leon teaches on camera — showing how to give tools a clear brief, automate repeat work, and review background jobs before anything goes out.
            </p>
            <div className="mt-8 flex flex-wrap gap-3">
              <a href="#interest" className="csg-button">
                Join the interest list <ArrowRight className="h-4 w-4" aria-hidden="true" />
              </a>
              <a href="#labs" className="csg-button-secondary">
                See the 4 live labs
              </a>
            </div>
            <p className="mt-5 text-sm text-slate-600">
              Public enrollment is closed while the first live group is prepared. No prices or dates are announced yet.
            </p>
          </div>

          <div className="rounded-2xl border border-[#ded7c9] bg-white p-6 shadow-[0_18px_50px_rgba(15,23,42,0.06)] sm:p-8">
            <p className="csg-label text-ruby-700">What makes this different</p>
            <ul className="mt-5 space-y-4 text-sm leading-6 text-slate-700">
              <li className="flex gap-3">
                <Video className="mt-1 h-5 w-5 shrink-0 text-ruby-700" aria-hidden="true" />
                <span><strong className="text-slate-950">Leon on camera, live in Guam time:</strong> real working sessions, practice checkpoints, and direct feedback on your workflow.</span>
              </li>
              <li className="flex gap-3">
                <Cpu className="mt-1 h-5 w-5 shrink-0 text-ruby-700" aria-hidden="true" />
                <span><strong className="text-slate-950">Real daily tools:</strong> built around how Leon uses tools like T3, Codex, and Claude for everyday work.</span>
              </li>
              <li className="flex gap-3">
                <Workflow className="mt-1 h-5 w-5 shrink-0 text-ruby-700" aria-hidden="true" />
                <span><strong className="text-slate-950">Leave with a working system:</strong> a workflow that runs in the background, logs what it did, and waits for your review.</span>
              </li>
              <li className="flex gap-3">
                <ShieldCheck className="mt-1 h-5 w-5 shrink-0 text-ruby-700" aria-hidden="true" />
                <span><strong className="text-slate-950">Safe practice first:</strong> every lab runs on fictional or public sample files — never real client data, credentials, or work inboxes.</span>
              </li>
            </ul>
          </div>
        </div>
      </section>

      <section id="labs" className="scroll-mt-24 border-b border-slate-200 bg-white py-16 md:py-24" aria-labelledby="labs-title">
        <div className="container mx-auto grid gap-8 px-4 sm:px-8 lg:grid-cols-[0.8fr_1.2fr] lg:gap-16">
          <div>
            <p className="csg-label text-ruby-700">The 4 live labs</p>
            <h2 id="labs-title" className="mt-4 font-serif text-4xl font-semibold leading-tight text-slate-950 md:text-5xl">
              From a messy recurring task to a reviewed workflow.
            </h2>
            <p className="mt-5 max-w-md leading-7 text-slate-600">
              Designed for working adults, small-business operators, and technical staff who already use chat AI and want reliable workflows instead of one-off prompts.
            </p>
          </div>
          <div className="divide-y divide-slate-200 border-y border-slate-200">
            {LABS.map((lab) => (
              <article key={lab.number} className="grid gap-2 py-7 sm:grid-cols-[4.5rem_1fr] sm:gap-6">
                <span className="csg-label text-ruby-700">{lab.number}</span>
                <div>
                  <h3 className="text-2xl font-bold text-slate-950">{lab.title}</h3>
                  <p className="mt-2 leading-7 text-slate-600">{lab.detail}</p>
                  <p className="mt-3 text-sm font-bold text-ruby-700">You&apos;ll leave with: {lab.outcome}</p>
                </div>
              </article>
            ))}
          </div>
        </div>
      </section>

      <section className="border-b border-slate-200 bg-[#f1ede5] py-14 md:py-20">
        <div className="container mx-auto grid gap-8 px-4 sm:px-8 lg:grid-cols-[0.85fr_1.15fr] lg:items-center">
          <div>
            <p className="csg-label text-ruby-700">Prerequisites &amp; tools</p>
            <h2 className="mt-3 font-serif text-3xl font-semibold text-slate-950 md:text-4xl">
              Honest setup expectations before you enroll.
            </h2>
          </div>
          <ul className="space-y-3 text-sm leading-6 text-slate-700">
            <li className="flex gap-3">
              <Check className="mt-1 h-4 w-4 shrink-0 text-ruby-700" aria-hidden="true" />
              <span>You already use chat AI and are comfortable managing files and apps on your own computer. No coding background is required for the first workflow.</span>
            </li>
            <li className="flex gap-3">
              <Check className="mt-1 h-4 w-4 shrink-0 text-ruby-700" aria-hidden="true" />
              <span>Before enrollment opens, we will list the exact tools, supported operating systems, and any paid AI account plans (such as Codex or Claude) needed for the live labs.</span>
            </li>
            <li className="flex gap-3">
              <Check className="mt-1 h-4 w-4 shrink-0 text-ruby-700" aria-hidden="true" />
              <span>Every lab includes practice checkpoints and direct feedback on your workflow from Leon.</span>
            </li>
          </ul>
        </div>
      </section>

      <section id="interest" className="csg-dark-band scroll-mt-24 py-16 md:py-24">
        <div className="container mx-auto grid gap-8 px-4 sm:px-8 lg:grid-cols-[0.8fr_1.2fr] lg:gap-14">
          <div className="order-2 lg:order-1">
            <p className="csg-label text-ruby-200">Interest list</p>
            <h2 className="mt-3 font-serif text-4xl font-semibold leading-tight text-white md:text-5xl">
              Hear when Advanced AI opens.
            </h2>
            <p className="mt-4 max-w-lg leading-7 text-slate-300">
              Advanced AI is preselected below. Share your preferred live schedule in Guam time and the kind of recurring work you&apos;d like to streamline.
            </p>
            <p className="mt-4 text-sm leading-6 text-slate-300">
              Bringing a whole workplace team?{" "}
              <Link href="/for-teams#partner-inquiry" className="font-bold text-ruby-200 underline underline-offset-4 hover:text-white">
                Ask about a group workshop on For Teams
              </Link>
              .
            </p>
          </div>
          <div className="csg-light-surface order-1 border-t-4 border-ruby-600 bg-white p-6 text-slate-950 shadow-[0_24px_60px_-24px_rgba(0,0,0,0.55)] sm:p-8 lg:order-2">
            <UnifiedInquiryForm defaultMode="course" defaultCourses={["Advanced AI"]} />
          </div>
        </div>
      </section>
    </div>
  )
}

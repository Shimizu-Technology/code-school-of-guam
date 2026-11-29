import type { Metadata } from "next"
import Link from "next/link"
import { ArrowRight } from "lucide-react"
import { buildSocialMetadata } from "@/lib/metadata"

export const metadata: Metadata = {
  title: "Privacy Notice",
  description:
    "How Code School of Guam handles interest list signups, team workshop inquiries, analytics, and the website assistant.",
  alternates: { canonical: "/privacy" },
  ...buildSocialMetadata({
    title: "Privacy Notice | Code School of Guam",
    description:
      "Plain-language privacy notice for Code School of Guam's website forms, analytics, and assistant.",
    url: "/privacy",
  }),
}

export default function PrivacyPage() {
  return (
    <div className="bg-[#fbfaf7]">
      <section className="csg-page-hero bg-[#faf7f0] text-slate-950">
        <div className="container mx-auto px-4 sm:px-8">
          <p className="csg-label text-ruby-700">Privacy notice</p>
          <h1 className="mt-5 max-w-3xl font-serif text-5xl font-semibold leading-tight md:text-6xl">
            How we handle your information.
          </h1>
          <p className="mt-6 max-w-2xl text-lg leading-8 text-slate-600">
            This notice covers interest-list signups, team workshop inquiries, analytics, and the assistant on codeschoolofguam.com.
          </p>
        </div>
      </section>

      <section className="py-16 md:py-24">
        <div className="container mx-auto max-w-3xl space-y-10 px-4 text-slate-700 sm:px-8">
          <div>
            <h2 className="font-serif text-3xl font-semibold text-slate-950">Course interest lists &amp; inquiries</h2>
            <p className="mt-3 leading-7">
              When you join a course interest list or send a team workshop inquiry, we collect the details you submit (such as your name, email address, selected courses, optional schedule preferences, and your email consent) through Netlify Forms. We use this information only to email you about the courses you chose or to respond to your inquiry. We do not sell your information.
            </p>
            <p className="mt-3 leading-7">
              You can unsubscribe or ask us to delete your signup at any time by replying to an update email or writing to{" "}
              <a href="mailto:codeschoolofguam@gmail.com" className="font-semibold text-ruby-800 underline underline-offset-4">
                codeschoolofguam@gmail.com
              </a>
              .
            </p>
          </div>

          <div>
            <h2 className="font-serif text-3xl font-semibold text-slate-950">Youth and families</h2>
            <p className="mt-3 leading-7">
              Our interest lists are intended for adults (18 or older), including parents, guardians, and educators. If you are under 18, please ask a parent or guardian to join for you using their own email address. Youth AI sessions are offered only through schools or community hosts with guardian consent.
            </p>
          </div>

          <div>
            <h2 className="font-serif text-3xl font-semibold text-slate-950">Analytics and browser tools</h2>
            <p className="mt-3 leading-7">
              We use PostHog to understand page visits and diagnose site issues. Form fields and code typed into the homepage Python editor are masked or excluded from session recordings. Python code you run on the homepage executes locally inside your own browser using WebAssembly.
            </p>
          </div>

          <div>
            <h2 className="font-serif text-3xl font-semibold text-slate-950">Website assistant</h2>
            <p className="mt-3 leading-7">
              The optional CSG Assistant answers questions about our courses and school policies using reviewed school information. Please do not share sensitive personal, financial, or student records in the chat.
            </p>
          </div>

          <div className="border-t border-[#ded7c9] pt-8">
            <h2 className="font-serif text-3xl font-semibold text-slate-950">Questions or deletion requests</h2>
            <p className="mt-3 leading-7">
              Email{" "}
              <a href="mailto:codeschoolofguam@gmail.com" className="font-semibold text-ruby-800 underline underline-offset-4">
                codeschoolofguam@gmail.com
              </a>{" "}
              or call{" "}
              <a href="tel:+16714830219" className="font-semibold text-ruby-800 underline underline-offset-4">
                (671) 483-0219
              </a>
              . Separate written course terms and privacy notices apply inside CSG Learn when paid enrollment opens.
            </p>
            <Link href="/courses" className="csg-button mt-6">
              Back to courses <ArrowRight className="h-4 w-4" aria-hidden="true" />
            </Link>
          </div>
        </div>
      </section>
    </div>
  )
}

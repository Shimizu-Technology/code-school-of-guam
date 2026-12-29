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
            <h2 className="font-serif text-3xl font-semibold text-slate-950">Course interest list</h2>
            <p className="mt-3 leading-7">
              Code School of Guam uses Netlify Forms to collect your email address, adult role, selected courses, optional AI for Everyone preference, and the date and time you consented. Authorized Code School of Guam staff will use these details to email you dates and enrollment updates for the courses you selected.
            </p>
            <p className="mt-3 leading-7">
              We have not started sending course-update emails yet. When we start sending course updates, we will use Resend from a Code School of Guam address, with an unsubscribe link in every email and replies to{" "}
              <a href="mailto:codeschoolofguam@gmail.com" className="font-semibold text-ruby-800 underline underline-offset-4">
                codeschoolofguam@gmail.com
              </a>
              . We will copy your email address from Netlify Forms into Resend only when we prepare to send updates, excluding anyone who has already unsubscribed or asked to be deleted.
            </p>
            <p className="mt-3 leading-7">
              You can unsubscribe at any time using the unsubscribe link in any course update email, or ask us to unsubscribe you or delete your signup by replying to an update email or writing to{" "}
              <a href="mailto:codeschoolofguam@gmail.com" className="font-semibold text-ruby-800 underline underline-offset-4">
                codeschoolofguam@gmail.com
              </a>
              .
            </p>
            <p className="mt-3 leading-7">
              If you unsubscribe, we stop sending you course updates and keep your email address and the date on a private do-not-email list, so we don’t add you back by mistake. If you sign up again later, we’ll email you once to confirm before we send updates.
            </p>
            <p className="mt-3 leading-7">
              If you ask us to delete your course signup, we delete it from Netlify Forms and Gmail, and from Resend if we added you there. If you also get other emails from Code School, we only take you off the course list in Resend. We keep your email address and the date of your request on the do-not-email list.
            </p>
            <p className="mt-3 leading-7">
              You can also ask us to delete everything we hold about you from our website forms and email. We may need to keep a message that’s also about someone else, and we’ll tell you if we do. Emails we already sent can stay in Resend’s records for up to 30 days. We keep your address on the do-not-email list unless you ask us not to.
            </p>
            <p className="mt-3 leading-7">
              We will review the course interest list every 90 days and delete signups and contacts we no longer need, such as signups for courses that opened more than 90 days ago.
            </p>
          </div>

          <div>
            <h2 className="font-serif text-3xl font-semibold text-slate-950">Bootcamp updates and team inquiries</h2>
            <p className="mt-3 leading-7">We use Netlify Forms to collect the contact details, preferences, and consent you submit on these forms. We use them to send bootcamp updates you request or to respond to your inquiry.</p>
          </div>

          <div>
            <h2 className="font-serif text-3xl font-semibold text-slate-950">How website forms are delivered</h2>
            <p className="mt-3 leading-7">Netlify stores submissions and records request details, including your IP address, browser user agent, and the page you came from. Netlify also sends a submission notification to our school’s Gmail inbox.</p>
          </div>

          <div>
            <h2 className="font-serif text-3xl font-semibold text-slate-950">Youth and families</h2>
            <p className="mt-3 leading-7">
              Our interest lists are intended for adults (18 or older), including parents, guardians, and educators. If you are under 18, please ask a parent or guardian to join for you using their own email address. A parent or guardian can ask about hosted youth workshops through For Teams.
            </p>
          </div>

          <div>
            <h2 className="font-serif text-3xl font-semibold text-slate-950">Analytics and browser tools</h2>
            <p className="mt-3 leading-7">
              We use PostHog to understand page visits and diagnose site issues. The course interest form and its submission are excluded from PostHog recording and analytics. Code typed into the homepage Python editor is masked in session recordings. Python code you run on the homepage executes locally inside your own browser using WebAssembly.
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
              . Separate written course terms and privacy notices apply inside Hafa Class (formerly CSG Learn) when paid enrollment opens.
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

import type { Metadata } from "next"
import { assistantModel } from "@/lib/chat-models"
import Link from "next/link"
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
    <div>
      <section className="d-night i-hero i-plain">
        <div className="d-wrap i-lead">
          <p className="d-note"># privacy notice</p>
          <h1>
            How we handle your information.
          </h1>
          <p>
            This notice covers interest-list signups, team workshop inquiries, analytics, and the assistant on codeschoolofguam.com.
          </p>
        </div>
      </section>

      <section className="d-day i-band">
        <div className="d-wrap i-prose">
          <div>
            <h2>Course interest list</h2>
            <p>
              Code School of Guam uses Netlify Forms to collect your email address, adult role, selected courses, optional AI for Everyone preference, and the date and time you consented. Authorized Code School of Guam staff will use these details to email you dates and enrollment updates for the courses you selected.
            </p>
            <p>
              We have not started sending course-update emails yet. When we start sending course updates, we will use Resend from a Code School of Guam address, with an unsubscribe link in every email and replies to{" "}
              <a href="mailto:codeschoolofguam@gmail.com">
                codeschoolofguam@gmail.com
              </a>
              . We will copy your email address from Netlify Forms into Resend only when we prepare to send updates, excluding anyone who has already unsubscribed or asked to be deleted.
            </p>
            <p>
              You can unsubscribe at any time using the unsubscribe link in any course update email, or ask us to unsubscribe you or delete your signup by replying to an update email or writing to{" "}
              <a href="mailto:codeschoolofguam@gmail.com">
                codeschoolofguam@gmail.com
              </a>
              .
            </p>
            <p>
              If you unsubscribe, we stop sending you course updates and keep your email address and the date on a private do-not-email list, so we don’t add you back by mistake. If you sign up again later, we’ll email you once to confirm before we send updates.
            </p>
            <p>
              If you ask us to delete your course signup, we delete it from Netlify Forms and Gmail, and from Resend if we added you there. If you also get other emails from Code School, we only take you off the course list in Resend. We keep your email address and the date of your request on the do-not-email list.
            </p>
            <p>
              You can also ask us to delete everything we hold about you from our website forms and email. We may need to keep a message that’s also about someone else, and we’ll tell you if we do. Emails we already sent can stay in Resend’s records for up to 30 days. We keep your address on the do-not-email list unless you ask us not to.
            </p>
            <p>
              We will review the course interest list every 90 days and delete signups and contacts we no longer need, such as signups for courses that opened more than 90 days ago.
            </p>
          </div>

          <div>
            <h2>Bootcamp updates and team inquiries</h2>
            <p>We use Netlify Forms to collect the contact details, preferences, and consent you submit on these forms. We use them to send bootcamp updates you request or to respond to your inquiry.</p>
          </div>

          <div>
            <h2>How website forms are delivered</h2>
            <p>Netlify stores submissions and records request details, including your IP address, browser user agent, and the page you came from. Netlify also sends a submission notification to our school’s Gmail inbox.</p>
          </div>

          <div>
            <h2>Youth and families</h2>
            <p>
              Our website interest lists are for adults, including parents, guardians, and educators. Python Fundamentals is for anyone 13 or older; if you&apos;re under 18, a parent or guardian must join the interest list for you using their own email address. A parent or guardian can ask about hosted youth workshops through For Teams.
            </p>
          </div>

          <div>
            <h2>Analytics and browser tools</h2>
            <p>
              We use PostHog to understand page visits and diagnose site issues. The course interest form and its submission are excluded from PostHog recording and analytics. Code typed into the Python editors on this site, on the homepage and the Python Fundamentals page, is masked in session recordings. Python code you run on this site executes locally inside your own browser using WebAssembly.
            </p>
          </div>

          <div>
            <h2 id="assistant">Website assistant</h2>
            <p>
              When you use the CSG Assistant, we send your question and up to 10 recent messages to OpenRouter. OpenRouter sends them to {assistantModel.company}, which runs the AI that answers you. We only use providers that don’t train their AI on your messages.
            </p>
            <p>
              We don’t save your conversation. Closing the chat clears it. Please leave out passwords, payment details and private student information.
            </p>
          </div>

          <div>
            <h2>Questions or deletion requests</h2>
            <p>
              Email{" "}
              <a href="mailto:codeschoolofguam@gmail.com">
                codeschoolofguam@gmail.com
              </a>{" "}
              or call{" "}
              <a href="tel:+16714830219">
                (671) 483-0219
              </a>
              . Separate written course terms and privacy notices apply inside Hafa Class (formerly CSG Learn) when paid enrollment opens.
            </p>
            <Link href="/courses" className="d-btn">Back to courses</Link>
          </div>
        </div>
      </section>
    </div>
  )
}

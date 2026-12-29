import type { Metadata } from "next"
import Link from "next/link"
import { UnifiedInquiryForm } from "@/components/unified-inquiry-form"
import { buildSocialMetadata } from "@/lib/metadata"

export const metadata: Metadata = {
  title: "Future Bootcamp Updates",
  description: "Get notified if Code School of Guam schedules a future full bootcamp cohort, or switch to course updates or partnership inquiries.",
  alternates: { canonical: "/interest" },
  ...buildSocialMetadata({
    title: "Future Bootcamp Updates | Code School of Guam",
    description: "Get notified if Code School of Guam schedules a future full bootcamp cohort.",
    url: "/interest",
  }),
}

export default function InterestPage() {
  return (
    <div>
      <section className="d-day i-hero">
        <div className="d-wrap i-form">
          <div className="i-lead">
            <p className="d-note"># bootcamp updates</p>
            <h1>Ask about a future bootcamp</h1>
            <p>The March 2026 bootcamp is closed, and we haven’t scheduled another. Leave your email and we’ll write if we do.</p>
            <p>You can start sooner with <Link href="/courses">a shorter course</Link>, or see <Link href="/programs">what the bootcamp covered</Link>.</p>
          </div>
          <div className="i-card">
            <UnifiedInquiryForm defaultMode="bootcamp" />
          </div>
        </div>
      </section>
    </div>
  )
}

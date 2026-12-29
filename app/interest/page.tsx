import type { Metadata } from "next"
import Link from "next/link"
import { UnifiedInquiryForm } from "@/components/unified-inquiry-form"
import { buildSocialMetadata } from "@/lib/metadata"

export const metadata: Metadata = {
  title: "Future Bootcamp Updates",
  description: "Get notified if Code School of Guam schedules a future full bootcamp cohort, or go to course updates and team workshops.",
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
            <p>The <Link href="/programs">March 2026 bootcamp</Link> is closed. Leave your email and we’ll write if we schedule another.</p>
            <p className="i-instead">Here for something else?<br /><Link href="/courses#course-interest">Course updates</Link><Link href="/for-teams#partner-inquiry">A workshop for your group</Link></p>
          </div>
          <div className="i-card">
            <UnifiedInquiryForm defaultMode="bootcamp" />
          </div>
        </div>
      </section>
    </div>
  )
}

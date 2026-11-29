import type { Metadata } from "next"
import { buildSocialMetadata } from "@/lib/metadata"

export const metadata: Metadata = {
  title: "Full-Stack & AI Curriculum",
  description: "See the original full-stack and AI engineering curriculum for the closed March 2026 bootcamp.",
  alternates: { canonical: "/curriculum" },
  ...buildSocialMetadata({
    title: "Full-Stack & AI Curriculum | Code School of Guam",
    description: "The closed March 2026 bootcamp covered Ruby, Rails, React, Python, and AI engineering.",
    url: "/curriculum",
  }),
}

export default function CurriculumLayout({ children }: { children: React.ReactNode }) { return children }

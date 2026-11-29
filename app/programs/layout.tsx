import type { Metadata } from "next"
import { buildSocialMetadata } from "@/lib/metadata"

export const metadata: Metadata = {
  title: "Bootcamp Archive",
  description: "See the curriculum and historical tuition for Code School of Guam's closed March 2026 bootcamp.",
  alternates: { canonical: "/programs" },
  ...buildSocialMetadata({
    title: "Bootcamp Archive | Code School of Guam",
    description: "An archive of the closed March 2026 bootcamp. The school has not announced a future cohort.",
    url: "/programs",
  }),
}

export default function ProgramsLayout({ children }: { children: React.ReactNode }) { return children }

import type { Metadata } from "next"
import { buildSocialMetadata } from "@/lib/metadata"

export const metadata: Metadata = {
  title: "About Us",
  description: "Meet the people and mission behind Code School of Guam and learn how the school is building local software talent and opportunity.",
  alternates: { canonical: "/about" },
  ...buildSocialMetadata({
    title: "About Code School of Guam",
    description: "Local instruction, professional software context, and a long-term commitment to growing Guam's technology community.",
    url: "/about",
  }),
}

export default function AboutLayout({ children }: { children: React.ReactNode }) { return children }

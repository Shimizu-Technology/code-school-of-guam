import type { Metadata } from "next"
import { buildSocialMetadata } from "@/lib/metadata"

export const metadata: Metadata = {
  title: "Student Work: Apps by Our Graduates",
  description: "See four apps Code School of Guam graduates designed and built, watch them present their capstones, and try an alumni team project.",
  alternates: { canonical: "/projects" },
  ...buildSocialMetadata({
    title: "Student Work | Code School of Guam",
    description: "Four apps by Code School of Guam graduates, with the demos they gave themselves.",
    url: "/projects",
  }),
}

export default function ProjectsLayout({ children }: { children: React.ReactNode }) { return children }

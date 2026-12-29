"use client"

import type { ReactNode } from "react"
import { usePathname } from "next/navigation"

/** The live site's own header, footer, chat and font preloads. The design directions bring theirs, so they skip these. */
export function SiteOnly({ children }: { children: ReactNode }) {
  return usePathname()?.startsWith("/_directions") ? null : <>{children}</>
}

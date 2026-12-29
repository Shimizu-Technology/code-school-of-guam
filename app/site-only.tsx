"use client"

import type { ReactNode } from "react"
import { usePathname } from "next/navigation"

/** The live site's own header, footer, chat and font preloads. The design directions bring theirs, so they skip these. */
export function SiteOnly({ children }: { children: ReactNode }) {
  return usePathname()?.startsWith("/_directions") ? null : <>{children}</>
}

/** The live site's page font (Manrope) is set in globals.css, and Safari fetches it before it can see that a direction
 * page uses its own. This says so in the head. Goes away with app/_directions. */
export function DirectionFont() {
  return usePathname()?.startsWith("/_directions") ? <style>{"html,body{font-family:system-ui,sans-serif!important}"}</style> : null
}

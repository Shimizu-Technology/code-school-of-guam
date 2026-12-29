import type { Metadata } from "next"
import { notFound } from "next/navigation"
import "./directions.css"

// Round 2 design directions (D and E) for the 2027 redesign. Local review only: a production
// build answers 404 here unless DIRECTIONS=1 is set by hand. Delete this whole folder
// before the real build.
export const dynamic = "force-dynamic"
export const metadata: Metadata = { title: "Direction", robots: { index: false, follow: false } }

export default function DirectionsLayout({ children }: { children: React.ReactNode }) {
  if (process.env.NODE_ENV === "production" && process.env.DIRECTIONS !== "1") notFound()
  return <div className="dir">{children}</div>
}

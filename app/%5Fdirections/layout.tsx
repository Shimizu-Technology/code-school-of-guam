import type { Metadata, Viewport } from "next"
import { notFound } from "next/navigation"
import "./directions.css"

// The design direction (D) for the 2027 redesign. Local review only: a production
// build answers 404 here unless DIRECTIONS=1 is set by hand. Delete this whole folder
// before the real build.
export const dynamic = "force-dynamic"
export const metadata: Metadata = { title: { absolute: "Code School of Guam: Python and AI courses made on Guam" }, robots: { index: false, follow: false } }
// The first screen is the night sky, so the browser's own bar matches it.
export const viewport: Viewport = { themeColor: "#0a1020" }

export default function DirectionsLayout({ children }: { children: React.ReactNode }) {
  if (process.env.NODE_ENV === "production" && process.env.DIRECTIONS !== "1") notFound()
  return <div className="dir">{children}</div>
}

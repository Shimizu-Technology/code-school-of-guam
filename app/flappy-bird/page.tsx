import type { Metadata } from "next"
import Link from "next/link"
import FlappyBirdGame from "@/components/flappy-bird-game"
import { buildSocialMetadata } from "@/lib/metadata"

export const metadata: Metadata = {
  title: "Flappy Bird Demo",
  description: "Play our Flappy Bird clone and see how coding can create fun games!",
  alternates: { canonical: "/flappy-bird" },
  ...buildSocialMetadata({
    title: "Flappy Bird Demo | Code School of Guam",
    description: "Play a student-friendly browser game and see what learning to code can create.",
    url: "/flappy-bird",
  }),
}

export default function FlappyBirdPage() {
  return (
    <div>
      <section className="d-night i-hero i-game">
        <div className="d-wrap">
          <div className="i-lead">
            <p className="d-note"># demo</p>
            <h1>A small game, to see how one works</h1>
            <p>This Flappy Bird clone is a school demo, not a student project. It uses variables for the bird’s height and speed, a loop that redraws the screen, and an if that checks for a crash.</p>
            <Link href="/projects" className="d-link">See what graduates built</Link>
          </div>
          <FlappyBirdGame />
        </div>
      </section>
    </div>
  )
}

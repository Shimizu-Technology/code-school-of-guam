import { Join, LIST_NOTE, Stars } from "@/components/site/parts"
import { Showcase } from "@/components/site/showcase"

export default function ProjectsPage() {
  return (
    <div>
      <section className="d-night i-hero i-work">
        <Stars hour={9} />
        <div className="d-wrap i-lead">
          <p className="d-note"># student work</p>
          <h1>What our graduates built</h1>
          <p>Eleven people started our two bootcamps in 2025, and all eleven finished. Each one designed, built and presented a working app. Here are four of them.</p>
        </div>
      </section>
      <Showcase />
      <section className="d-day d-sage i-band">
        <div className="d-wrap i-two">
          <div>
            <h2>Still building after class</h2>
            <p>Our alumni internship team is making Party Games Hub, a set of games you play by passing one phone around. Imposter is ready to play, and more games are on the way.</p>
            <a href="https://party-games.shimizu-technology.com/" target="_blank" rel="noopener noreferrer" className="d-link">Play Imposter</a>
          </div>
          <div>
            <h3>The bootcamps have closed</h3>
            <p>These apps took a full program. The courses we offer now are smaller first steps, and Python Fundamentals starts from zero.</p>
          </div>
        </div>
      </section>
      <Join hour={15} title="Start with your first program">{LIST_NOTE}</Join>
    </div>
  )
}

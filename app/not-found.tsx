import Link from "next/link"
import { Stars } from "@/components/site/parts"

export default function NotFound() {
  return (
    <div>
      <section className="d-night i-hero i-lost">
        <Stars hour={2} />
        <div className="d-wrap i-lead">
          <p className="d-note"># 404</p>
          <h1>That page isn’t here.</h1>
          <p>The link may have moved, or the address may have a typo.</p>
          <pre aria-hidden="true"><span data-k="k">if</span>{" page "}<span data-k="k">not in</span>{" site:\n    go("}<span data-k="s">&quot;home&quot;</span>{")"}</pre>
          <Link href="/" className="d-btn">Go home</Link>
          <ul>
            <li><Link href="/courses" className="d-link">Courses</Link></li>
            <li><Link href="/programs" className="d-link">Bootcamp archive</Link></li>
            <li><Link href="/flappy-bird" className="d-link">Or play a small game we made</Link></li>
          </ul>
        </div>
      </section>
    </div>
  )
}

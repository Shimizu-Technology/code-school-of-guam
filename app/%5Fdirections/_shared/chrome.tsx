import Link from "next/link"
import { COURSE_INTEREST_HREF, CSG_LEARN_URL } from "@/lib/python-offer"
import { EMAIL, PHONE, PHONE_HREF } from "./facts"
import { Mark } from "./mark"

const NAV = [["Courses", "/courses"], ["Student work", "/projects"], ["For teams", "/for-teams"], ["About", "/about"]] as const
const MORE = [["Questions", "/faq"], ["Bootcamp archive", "/programs"], ["Privacy", "/privacy"]] as const

/** Shared markup only. Each direction styles .top and .foot itself. */
export function Top({ home, gear, cursor }: { home: string; gear?: string; cursor?: string }) {
  return (
    <header className="top">
      <Link href={home} className="top-brand">
        <Mark size={36} gear={gear} cursor={cursor} />
        <span>Code School of&nbsp;Guam</span>
      </Link>
      <nav aria-label="Main">
        {NAV.map(([label, href]) => <Link key={href} href={href}>{label}</Link>)}
        <a href={CSG_LEARN_URL}>Student login</a>
      </nav>
      <Link href={COURSE_INTEREST_HREF} className="top-cta">Join the course list</Link>
      <details className="top-menu">
        <summary>Menu</summary>
        <div>
          {[...NAV, ...MORE].map(([label, href]) => <Link key={href} href={href}>{label}</Link>)}
          <a href={CSG_LEARN_URL}>Student login</a>
        </div>
      </details>
    </header>
  )
}

export function Foot({ gear, cursor }: { gear?: string; cursor?: string }) {
  return (
    <footer className="foot">
      <p className="foot-name"><Mark size={64} gear={gear} cursor={cursor} /><span>Code School of Guam</span></p>
      <p className="foot-reach"><a href={PHONE_HREF}>{PHONE}</a><a href={`mailto:${EMAIL}`}>{EMAIL}</a></p>
      <nav aria-label="Footer">
        {[...NAV, ...MORE].map(([label, href]) => <Link key={href} href={href}>{label}</Link>)}
        <a href={CSG_LEARN_URL}>Student Login <span>(Hafa Class)</span></a>
        <a href="https://shimizu-technology.com">Shimizu Technology</a>
      </nav>
    </footer>
  )
}

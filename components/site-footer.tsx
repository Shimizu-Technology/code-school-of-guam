import Link from "next/link"
import { Logo } from "@/components/site/logo"
import { EMAIL, PHONE, PHONE_HREF } from "@/lib/facts"
import { CSG_LEARN_URL } from "@/lib/python-offer"

const LINKS = [
  ["Courses", "/courses"], ["Python Fundamentals", "/courses/python-fundamentals"], ["AI for Everyone", "/courses/ai-for-everyone"], ["Advanced AI", "/courses/advanced-ai"],
  ["Student work", "/projects"], ["For teams", "/for-teams"], ["About", "/about"], ["Questions", "/faq"],
  ["Bootcamp archive", "/programs"], ["Bootcamp updates", "/interest"], ["Privacy", "/privacy"],
] as const

export function SiteFooter() {
  return (
    <footer className="d-night">
      <div className="d-wrap foot">
        <Logo className="foot-logo" />
        <p className="foot-reach"><a href={PHONE_HREF}>{PHONE}</a><a href={`mailto:${EMAIL}`}>{EMAIL}</a></p>
        <nav aria-label="Footer">
          {LINKS.map(([label, href]) => <Link key={href} href={href}>{label}</Link>)}
          <a href="https://shimizu-technology.com">Shimizu Technology</a>
          <a href={CSG_LEARN_URL} className="foot-login">Student login (Hafa&nbsp;Class)</a>
        </nav>
      </div>
    </footer>
  )
}

import Link from "next/link"
import { COURSE_INTEREST_HREF, CSG_LEARN_URL } from "@/lib/python-offer"
import { Menu } from "./menu"
import { EMAIL, PHONE, PHONE_HREF } from "./facts"

const NAV = [["Courses", "/courses"], ["Student work", "/projects"], ["For teams", "/for-teams"], ["About", "/about"]] as const
const MORE = [["Questions", "/faq"], ["Bootcamp archive", "/programs"], ["Privacy", "/privacy"]] as const

/** The school's real logo, traced from public/CSG-Logo.png. It already says the name. Dark ground only. */
function Logo({ className }: { className: string }) {
  // eslint-disable-next-line @next/next/no-img-element -- a small SVG gains nothing from the image service
  return <img src="/directions/csg-logo.svg" alt="CSG, Code School of Guam" width={359.5} height={176.5} className={className} />
}

/** Shared markup only. Each direction styles .top and .foot itself. */
export function Top({ courses = "/#courses" }: { courses?: string }) {
  return (
    <header className="top">
      <a href="#content" className="skip-link">Skip to content</a>
      <Link href="/" className="top-brand">
        <Logo className="top-logo" />
      </Link>
      <nav aria-label="Main">
        {NAV.map(([label, href]) => <Link key={href} href={href}>{label}</Link>)}
        <a href={CSG_LEARN_URL}>Student login</a>
      </nav>
      <Link href={COURSE_INTEREST_HREF} className="top-cta">Join the course list</Link>
      <Link href={courses} className="top-quick">Courses</Link>
      <Menu>
          <Link href={COURSE_INTEREST_HREF} className="top-join">Join the course list</Link>
          {[...NAV, ...MORE].map(([label, href]) => <Link key={href} href={href}>{label}</Link>)}
          <a href={CSG_LEARN_URL}>Student login</a>
      </Menu>
    </header>
  )
}

export function Foot() {
  return (
    <footer className="foot">
      <p className="foot-name"><Logo className="foot-logo" /></p>
      <p className="foot-reach"><a href={PHONE_HREF}>{PHONE}</a><a href={`mailto:${EMAIL}`}>{EMAIL}</a></p>
      <nav aria-label="Footer">
        {[...NAV, ...MORE].map(([label, href]) => <Link key={href} href={href}>{label}</Link>)}
        <a href={CSG_LEARN_URL}>Student login</a>
        <a href="https://shimizu-technology.com">Shimizu Technology</a>
      </nav>
    </footer>
  )
}

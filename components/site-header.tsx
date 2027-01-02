"use client"

import { useEffect, useState } from "react"
import Link from "next/link"
import { usePathname } from "next/navigation"
import { requestChatClose } from "@/components/chat-state"
import { Logo } from "@/components/site/logo"
import { Menu } from "@/components/site/menu"
import { COURSE_INTEREST_HREF, CSG_LEARN_URL } from "@/lib/python-offer"

const NAV = [["Courses", "/courses"], ["Student work", "/projects"], ["For teams", "/for-teams"], ["About", "/about"]] as const
const MORE = [["Questions", "/faq"], ["Bootcamp archive", "/programs"], ["Privacy", "/privacy"]] as const

export function SiteHeader() {
  const path = usePathname()
  const [scrolled, setScrolled] = useState(false)

  useEffect(() => {
    const look = () => setScrolled(window.scrollY > 8)
    look()
    window.addEventListener("scroll", look, { passive: true })
    return () => window.removeEventListener("scroll", look)
  }, [])

  const here = (href: string) => (path === href || path?.startsWith(`${href}/`) ? "page" : undefined)
  const link = ([label, href]: readonly [string, string]) => <Link key={href} href={href} aria-current={here(href)}>{label}</Link>

  return (
    <header className="top" data-scrolled={scrolled || undefined}>
      <div className="d-wrap top-in">
        <Link href="/" className="top-brand"><Logo className="top-logo" /></Link>
        <nav aria-label="Main navigation" className="top-nav">
          {NAV.map(link)}
          <a href={CSG_LEARN_URL}>Student login</a>
        </nav>
        <Link href={COURSE_INTEREST_HREF} className="top-cta">Join the course list</Link>
        <Link href="/courses" className="top-quick" aria-current={here("/courses")}>Courses</Link>
        <Menu onOpen={requestChatClose}>
          <nav aria-label="Menu">
            <Link href={COURSE_INTEREST_HREF} className="top-join">Join the course list</Link>
            {[...NAV, ...MORE].map(link)}
            <a href={CSG_LEARN_URL}>Student login</a>
          </nav>
        </Menu>
      </div>
    </header>
  )
}

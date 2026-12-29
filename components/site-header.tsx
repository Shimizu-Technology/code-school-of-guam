"use client"

import { useEffect, useRef, useState } from "react"
import Link from "next/link"
import { usePathname } from "next/navigation"
import { MessageCircle } from "lucide-react"
import { CHAT_STATE_EVENT, requestChatClose, requestChatToggle, type ChatStateDetail } from "@/components/chat-state"
import { Logo } from "@/components/site/logo"
import { Menu } from "@/components/site/menu"
import { COURSE_INTEREST_HREF, CSG_LEARN_URL } from "@/lib/python-offer"

const NAV = [["Courses", "/courses"], ["Student work", "/projects"], ["For teams", "/for-teams"], ["About", "/about"]] as const
const MORE = [["Questions", "/faq"], ["Bootcamp archive", "/programs"], ["Privacy", "/privacy"]] as const

/**
 * On phones the bar stays at the top, because the chat button lives in it. From 64rem up it scrolls away
 * and the chat has its own round button (chat-button.tsx). Over Home's sky it is clear until you scroll.
 */
export function SiteHeader() {
  const path = usePathname()
  const chat = useRef<HTMLButtonElement>(null)
  const [chatOpen, setChatOpen] = useState(false)
  const [scrolled, setScrolled] = useState(false)

  useEffect(() => {
    const look = () => setScrolled(window.scrollY > 8)
    look()
    window.addEventListener("scroll", look, { passive: true })
    return () => window.removeEventListener("scroll", look)
  }, [])

  useEffect(() => {
    const heard = (event: Event) => {
      const detail = (event as CustomEvent<ChatStateDetail>).detail
      if (!detail) return
      setChatOpen(detail.open)
      // If opening the menu is what closed the chat, focus stays with the menu.
      if (!detail.open && detail.returnFocusToHeader && !document.querySelector(".top-menu[open]")) chat.current?.focus()
    }
    window.addEventListener(CHAT_STATE_EVENT, heard)
    return () => window.removeEventListener(CHAT_STATE_EVENT, heard)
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
        <button ref={chat} type="button" className="top-chat" onClick={requestChatToggle} aria-label={chatOpen ? "Close chat" : "Open chat"} aria-expanded={chatOpen}>
          {/* the open chat has its own ×, right under this. One is enough. */}
          <MessageCircle aria-hidden="true" />
        </button>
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

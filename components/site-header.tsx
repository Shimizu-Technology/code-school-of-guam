"use client"

import { useEffect, useRef, useState } from "react"
import Image from "next/image"
import Link from "next/link"
import { usePathname } from "next/navigation"
import { ArrowRight, ArrowUpRight, Menu, MessageCircle, X } from "lucide-react"
import { Sheet, SheetContent, SheetDescription, SheetHeader, SheetTitle, SheetTrigger } from "@/components/ui/sheet"
import { CSG_LEARN_URL, PYTHON_UPDATES_HREF, PYTHON_UPDATES_LABEL } from "@/lib/python-offer"
import { CHAT_STATE_EVENT, requestChatClose, requestChatToggle, type ChatStateDetail } from "@/components/chat-state"

const primaryNavItems = [
  { href: "/courses", label: "Courses" },
  { href: "/projects", label: "Student Work" },
  { href: "/about", label: "About" },
  { href: "/for-teams", label: "For Teams" },
]

const secondaryNavItems = [
  { href: "/faq", label: "FAQ" },
  { href: "/programs", label: "Bootcamp archive" },
  { href: "/curriculum", label: "Bootcamp curriculum" },
  { href: "/internship", label: "Internship" },
  { href: "/interest", label: "Bootcamp updates" },
]

export function SiteHeader() {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false)
  const [chatOpen, setChatOpen] = useState(false)
  const [scrolled, setScrolled] = useState(false)
  const pathname = usePathname()
  const brandRef = useRef<HTMLAnchorElement>(null)
  const chatButtonRef = useRef<HTMLButtonElement>(null)

  useEffect(() => {
    const handleScroll = () => setScrolled(window.scrollY > 16)
    window.addEventListener("scroll", handleScroll, { passive: true })
    return () => window.removeEventListener("scroll", handleScroll)
  }, [])

  useEffect(() => setMobileMenuOpen(false), [pathname])

  useEffect(() => {
    const desktop = window.matchMedia("(min-width: 1024px)")
    const closeOnDesktop = () => {
      if (desktop.matches) setMobileMenuOpen(false)
    }
    closeOnDesktop()
    desktop.addEventListener("change", closeOnDesktop)
    return () => desktop.removeEventListener("change", closeOnDesktop)
  }, [])

  useEffect(() => {
    const handleChatState = (event: Event) => {
      const detail = (event as CustomEvent<ChatStateDetail>).detail
      if (!detail) return
      setChatOpen(detail.open)
      if (!detail.open && detail.returnFocusToHeader) {
        chatButtonRef.current?.focus()
      }
    }
    window.addEventListener(CHAT_STATE_EVENT, handleChatState)
    return () => window.removeEventListener(CHAT_STATE_EVENT, handleChatState)
  }, [])

  const isActive = (href: string) => pathname === href || pathname.startsWith(`${href}/`)

  return (
    <header className={`sticky top-0 z-50 border-b border-[#ded7c9] bg-[#faf7f0]/95 text-slate-950 backdrop-blur-xl transition-shadow ${scrolled ? "shadow-lg shadow-slate-950/10" : ""}`}>
      <nav aria-label="Main navigation" className="container mx-auto px-4 sm:px-8">
        <div className="flex h-[72px] items-center justify-between gap-4">
          <Link ref={brandRef} href="/" className="flex min-h-11 min-w-0 items-center gap-3 py-1">
            <Image src="/CSG-Logo.png" alt="Code School of Guam" width={36} height={36} className="h-9 w-9 shrink-0 rounded-md object-contain" />
            <span className="truncate text-base font-bold tracking-tight sm:text-lg">Code School of Guam</span>
          </Link>

          <div className="hidden items-center gap-1 lg:flex">
            {primaryNavItems.map((item) => (
              <Link key={item.href} href={item.href} aria-current={isActive(item.href) ? "page" : undefined} className={`csg-press whitespace-nowrap rounded-md px-3 py-2 text-sm font-semibold active:bg-[#e4dccd] ${isActive(item.href) ? "bg-[#eee7da] text-ruby-800" : "text-slate-600 hover:bg-[#eee7da] hover:text-slate-950"}`}>
                {item.label}
              </Link>
            ))}
          </div>

          <div className="hidden items-center gap-2 lg:flex">
            <a
              href={CSG_LEARN_URL}
              target="_blank"
              rel="noopener noreferrer"
              className="csg-press inline-flex min-h-11 items-center gap-1 whitespace-nowrap rounded-md px-3 py-2 text-sm font-semibold text-slate-700 hover:bg-[#eee7da] hover:text-slate-950 active:bg-[#e4dccd]"
            >
              Student Login <ArrowUpRight className="h-4 w-4" aria-hidden="true" />
            </a>
            <Link href={PYTHON_UPDATES_HREF} className="csg-press inline-flex min-h-11 items-center gap-2 whitespace-nowrap rounded-md bg-ruby-600 px-4 py-2.5 text-sm font-bold text-white hover:bg-ruby-500 active:bg-ruby-800">
              {PYTHON_UPDATES_LABEL} <ArrowRight className="h-4 w-4" aria-hidden="true" />
            </Link>
          </div>

          <div className="flex items-center gap-1.5 lg:hidden">
            <button
              ref={chatButtonRef}
              type="button"
              onClick={() => {
                setMobileMenuOpen(false)
                requestChatToggle("header")
              }}
              aria-label={chatOpen ? "Close chat" : "Open chat"}
              aria-expanded={chatOpen}
              className={`csg-press inline-flex h-11 w-11 shrink-0 items-center justify-center rounded-full border shadow-sm transition-colors ${
                chatOpen
                  ? "border-slate-700 bg-slate-700 text-white hover:bg-slate-800"
                  : "border-ruby-700/20 bg-ruby-600 text-white hover:bg-ruby-700"
              }`}
            >
              {chatOpen ? (
                <X className="h-5 w-5" aria-hidden="true" />
              ) : (
                <MessageCircle className="h-5 w-5" aria-hidden="true" />
              )}
            </button>

            <Sheet
              open={mobileMenuOpen}
              onOpenChange={(open) => {
                if (open) requestChatClose()
                setMobileMenuOpen(open)
              }}
            >
              <SheetTrigger asChild>
                <button type="button" className="csg-press -mr-1.5 inline-flex h-11 w-11 shrink-0 items-center justify-center rounded-md text-slate-700 hover:bg-[#eee7da] hover:text-slate-950 active:bg-[#e4dccd]" aria-label="Open menu">
                  <Menu className="h-6 w-6" />
                </button>
              </SheetTrigger>
              <SheetContent side="right" onCloseAutoFocus={(event) => { if (window.matchMedia("(min-width: 1024px)").matches) { event.preventDefault(); brandRef.current?.focus() } }} className="max-h-dvh w-[min(88vw,26rem)] overflow-y-auto border-[#ded7c9] bg-[#faf7f0] p-0 text-slate-950 lg:hidden">
                <SheetHeader className="border-b border-[#ded7c9] py-5 pl-6 pr-16 text-left">
                  <SheetTitle className="font-serif text-2xl text-slate-950">Explore Code School</SheetTitle>
                  <SheetDescription className="text-slate-600">Courses, student work, team workshops, student login, and school information.</SheetDescription>
                </SheetHeader>
                <nav aria-label="Mobile navigation" className="space-y-1 px-4 py-5">
                  {primaryNavItems.map((item) => (
                    <Link key={item.href} href={item.href} aria-current={isActive(item.href) ? "page" : undefined} onClick={() => setMobileMenuOpen(false)} className={`block rounded-md px-4 py-3 transition-[background-color,color] duration-150 ease-out font-semibold active:bg-[#e4dccd] ${isActive(item.href) ? "bg-[#eee7da] text-ruby-800" : "text-slate-700 hover:bg-[#eee7da] hover:text-slate-950"}`}>{item.label}</Link>
                  ))}
                  <a href={CSG_LEARN_URL} target="_blank" rel="noopener noreferrer" onClick={() => setMobileMenuOpen(false)} className="flex min-h-11 items-center justify-between rounded-md px-4 py-3 font-semibold text-slate-700 transition-[background-color,color] duration-150 ease-out hover:bg-[#eee7da] active:bg-[#e4dccd]">
                    Student Login <ArrowUpRight className="h-4 w-4" aria-hidden="true" />
                  </a>
                  <Link href={PYTHON_UPDATES_HREF} onClick={() => setMobileMenuOpen(false)} className="csg-press mt-3 flex items-center justify-between rounded-md bg-ruby-600 px-4 py-3 font-bold text-white hover:bg-ruby-500 active:bg-ruby-800">{PYTHON_UPDATES_LABEL} <ArrowRight className="h-4 w-4" aria-hidden="true" /></Link>
                  <div className="my-4 border-t border-[#ded7c9] pt-4">
                    {secondaryNavItems.map((item) => <Link key={item.href} href={item.href} aria-current={isActive(item.href) ? "page" : undefined} onClick={() => setMobileMenuOpen(false)} className={`block rounded-md px-4 py-3 transition-[background-color,color] duration-150 ease-out text-sm font-semibold active:bg-[#e4dccd] ${isActive(item.href) ? "bg-[#eee7da] text-ruby-800" : "text-slate-700 hover:bg-[#eee7da]"}`}>{item.label}</Link>)}
                  </div>
                </nav>
              </SheetContent>
            </Sheet>
          </div>
        </div>
      </nav>
    </header>
  )
}

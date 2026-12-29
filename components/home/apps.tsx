"use client"

import Image from "next/image"
import { useEffect, useRef, useState } from "react"
import { Demo, Play, recording } from "@/components/site/demo"
import { APPS } from "@/lib/facts"

const SHOT = {
  // phones get two of the three columns, down to the end of the first row
  bluestar: ["/images/apps/bluestar-patterns.webp", "BlueStar’s dashboard: star patterns, wave patterns and bird migrations, with where each one points"],
  indecisive: ["/images/apps/indecisive-dishes.webp", "Indecisive’s matching suggestions for a couple: apple pie, served hot, and chocolate lava cake"],
  "weekly-dish": ["/images/apps/weekly-dish-plan.webp", "The Weekly Dish: Plan Your Week. Organize your meals for each day of the week."],
  "shared-shores": ["/images/apps/shared-shores-form.webp", "Shared Shores GU’s rental form: start date December 24, 6 days, total price $300, and a Request Rental button"],
} as const

/** The graduates' apps: the screen, who it's for, what it does, and their own demo. One demo plays at a time. */
export function Apps() {
  const [playing, setPlaying] = useState<string | null>(null)
  const strip = useRef<HTMLDivElement>(null)
  const [at, setAt] = useState(1)
  // Which app of the phone strip is most in view. Nothing runs unless the strip itself moves.
  useEffect(() => {
    const row = strip.current
    if (!row) return
    const look = () => {
      const most = row.scrollWidth - row.clientWidth
      setAt(most > 0 ? Math.round((row.scrollLeft / most) * (row.children.length - 1)) + 1 : 1)
    }
    row.addEventListener("scroll", look, { passive: true })
    return () => row.removeEventListener("scroll", look)
  }, [])
  /**
   * Brings a whole card into view, then resolves. The phone strip can leave a card half off the side,
   * and nothing should open or take focus where it can't be seen.
   */
  const turn = useRef<HTMLElement | null>(null)
  const reveal = (card: HTMLElement) => new Promise<boolean>((done) => {
    turn.current = card
    const behavior = matchMedia("(prefers-reduced-motion: reduce)").matches ? "instant" as const : "smooth" as const
    const row = strip.current
    const box = card.getBoundingClientRect()
    let to = 0
    if (row?.contains(card)) {
      const pad = parseFloat(getComputedStyle(row).paddingLeft)
      to = Math.max(0, Math.min(row.scrollWidth - row.clientWidth, row.scrollLeft + box.left - row.getBoundingClientRect().left - pad))
      if (Math.abs(to - row.scrollLeft) > 1) row.scrollTo({ left: to, behavior })
    }
    const over = box.height > innerHeight || box.top < 0 ? box.top - 8 : Math.max(0, box.bottom + 8 - innerHeight)
    if (over) scrollBy({ top: over, behavior })
    const began = performance.now()
    let last = NaN
    const wait = () => {
      if (turn.current !== card) return done(false)
      const inRow = !row?.contains(card) || Math.abs(row.scrollLeft - to) <= 1
      const late = performance.now() - began > 1000
      if (late && !inRow) row!.scrollTo({ left: to, behavior: "instant" })
      if (late || (inRow && scrollY === last)) return done(true)
      last = scrollY
      requestAnimationFrame(wait)
    }
    requestAnimationFrame(wait)
  })
  const cardOf = (e: React.SyntheticEvent<HTMLElement>) => e.currentTarget.closest("article")!
  const toggle = async (e: React.MouseEvent<HTMLButtonElement>, id: string, on: boolean) => {
    const button = e.currentTarget
    if (on) {
      setPlaying(null)
      button.focus({ preventScroll: true })
      await reveal(cardOf(e))
    } else if (await reveal(cardOf(e))) setPlaying(id)
  }
  /** Reached with the keyboard. A tap or click is handled by the click itself, so the button never slides out from under it. */
  const reached = (e: React.FocusEvent<HTMLElement>) => {
    if (e.target.matches(":focus-visible")) { const card = e.currentTarget; requestAnimationFrame(() => reveal(card)) }
  }
  const card = (app: (typeof APPS)[number], big = false) => {
    const on = playing === app.id
    const [src, alt] = SHOT[app.id]
    return (
      <article key={app.id} className={big ? "d-app d-big" : "d-app"} onFocus={reached}>
        <div className="d-screen">
          <Image src={src} alt={alt} width={big ? 1050 : 1000} height={big ? 690 : 714} sizes={big ? "760px" : "(min-width: 960px) 380px, 80vw"} className={big ? "d-wide-shot" : undefined} />
          {big ? <Image src="/images/apps/bluestar-patterns-phone.webp" alt="BlueStar’s dashboard: star patterns and wave patterns, with where each one points" width={690} height={388} sizes="100vw" quality={90} className="d-phone-shot" /> : null}
          {on ? <Demo video={app.video} start={app.start} title={`${app.name}, presented by its builder`} /> : null}
        </div>
        <div className="d-told">
          <h3>{app.name}</h3>
          <p><b>{app.who}.</b> {app.say}</p>
          <p className="d-fact">{app.cohort} capstone, {app.day}</p>
          <p className="d-acts">
            <button type="button" className="d-watch" onClick={(e) => toggle(e, app.id, on)}>
              {on ? "Close the video" : <><Play />Watch the demo</>}<span className="vh"> of {app.name}</span>
            </button>
            <a href={recording(app)} onClick={(e) => { reveal(cardOf(e)) }} target="_blank" rel="noopener noreferrer">On YouTube<span className="vh">: {app.name}</span></a>
          </p>
        </div>
      </article>
    )
  }
  return (
    <>
      {card(APPS[0], true)}
      <p className="d-count" aria-hidden="true">{at} of {APPS.length - 1}</p>
      <div className="d-three" ref={strip}>{APPS.slice(1).map((app) => card(app))}</div>
    </>
  )
}

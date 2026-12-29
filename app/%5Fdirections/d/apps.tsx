"use client"

import Image from "next/image"
import { useEffect, useRef, useState } from "react"
import { Demo, Play, recording } from "../_shared/demo"
import { APPS } from "../_shared/facts"

const SHOT = {
  bluestar: ["/directions/apps/bluestar-patterns.webp", "BlueStar’s dashboard: star patterns, wave patterns and bird migrations, with where each one points"],
  indecisive: ["/directions/apps/indecisive-result.webp", "Indecisive’s Couple’s Quiz, finished: Great news! We found 10 matching dishes for you both!"],
  "weekly-dish": ["/directions/apps/weekly-dish-plan.webp", "The Weekly Dish: Plan Your Week. Organize your meals for each day of the week."],
  "shared-shores": ["/directions/apps/shared-shores-listing.webp", "A Shared Shores GU listing: a jet ski for $250 a day, with a Reserve button"],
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
  const card = (app: (typeof APPS)[number], big = false) => {
    const on = playing === app.id
    const [src, alt] = SHOT[app.id]
    return (
      <article key={app.id} className={big ? "d-app d-big" : "d-app"}>
        <div className="d-screen">
          <Image src={src} alt={alt} width={big ? 1050 : 1000} height={big ? 690 : 714} sizes={big ? "(min-width: 640px) 760px, 153vw" : "(min-width: 960px) 380px, 80vw"} />
          {on ? <div className="d-demo"><Demo app={app} /></div> : null}
        </div>
        <div className="d-told">
          <h3>{app.name}</h3>
          <p><b>{app.who}.</b> {app.say}</p>
          <p className="d-fact">{app.cohort} capstone, {app.day}</p>
          <p className="d-acts">
            <button type="button" className="d-watch" onClick={() => setPlaying(on ? null : app.id)}>
              {on ? "Close the video" : <><Play />Watch the demo</>}<span className="vh"> of {app.name}</span>
            </button>
            <a href={recording(app)} target="_blank" rel="noopener noreferrer">On YouTube<span className="vh">: {app.name}</span></a>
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

"use client"

import Image from "next/image"
import { useState } from "react"
import { Demo, Play, recording } from "../_shared/demo"
import { APPS } from "../_shared/facts"

const SHOT = {
  bluestar: ["/directions/apps/bluestar-open.webp", "BlueStar, a night-sky blue app titled Micronesian Wayfinding Navigator, with a large compass"],
  indecisive: ["/directions/apps/indecisive-result.webp", "Indecisive’s Couple’s Quiz, finished: Great news! We found 10 matching dishes for you both!"],
  "weekly-dish": ["/directions/apps/weekly-dish-how.webp", "The Weekly Dish explaining how it works: Plan Your Week, and Save Your Favorites"],
  "shared-shores": ["/directions/apps/shared-shores-home.webp", "Shared Shores GU home page: Rent What You Need, When You Need It"],
} as const

/** The graduates' apps: the screen, who it's for, what it does, and their own demo. One demo plays at a time. */
export function Apps() {
  const [playing, setPlaying] = useState<string | null>(null)
  const card = (app: (typeof APPS)[number], big = false) => {
    const on = playing === app.id
    const [src, alt] = SHOT[app.id]
    return (
      <article key={app.id} className={big ? "d-app d-big" : "d-app"}>
        <div className="d-screen">
          <Image src={src} alt={alt} width={big ? 1092 : 1000} height={big ? 892 : 750} sizes={big ? "(min-width: 640px) 720px, 100vw" : "(min-width: 960px) 380px, 80vw"} />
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
      <div className="d-three">{APPS.slice(1).map((app) => card(app))}</div>
    </>
  )
}

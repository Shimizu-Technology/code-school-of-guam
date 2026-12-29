"use client"

import Image from "next/image"
import { useState } from "react"
import { Clip } from "../_shared/clip"
import { Demo, Play } from "../_shared/demo"
import { APPS } from "../_shared/facts"

const SHOT: Record<string, string> = {
  bluestar: "/directions/apps/bluestar-open.webp",
  indecisive: "/directions/apps/indecisive-m.webp",
  "weekly-dish": "/directions/apps/weekly-dish-m.webp",
  "shared-shores": "/directions/apps/shared-shores-m.webp",
}

/** A graduate's app: the screen, who it's for, what it does, one fact, and their own demo. */
export function App({ i }: { i: number }) {
  const app = APPS[i]
  const big = i === 0
  const [playing, setPlaying] = useState(false)
  return (
    <article className={big ? "d-app d-big" : "d-app"}>
      <div className="d-screen">
        <Image src={SHOT[app.id]} alt={app.alt} width={big ? 1092 : 1200} height={big ? 892 : 1200} sizes={big ? "(min-width: 640px) 720px, 100vw" : "(min-width: 960px) 380px, 80vw"} quality={80} />
        {big ? <Clip src="/directions/apps/bluestar-open.mp4" poster={SHOT.bluestar} on={!playing} /> : null}
        {playing ? <Demo app={app} className="d-demo" /> : null}
      </div>
      <div className="d-told">
        <h3>{app.name}</h3>
        <p><b>{app.who}.</b> {app.say}</p>
        <p className="d-fact">{app.cohort} capstone, {app.day}</p>
        <button type="button" className="d-watch" onClick={() => setPlaying(true)}><Play />Watch the demo<span className="vh"> of {app.name}</span></button>
      </div>
    </article>
  )
}

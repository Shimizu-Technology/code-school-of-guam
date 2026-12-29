"use client"

import Image from "next/image"
import { useState } from "react"
import { Demo, Play } from "../_shared/demo"
import { APPS } from "../_shared/facts"

interface Pic { src: string; w: number; h: number; sizes: string; small?: string }

/** One graduate's app: the screen large, then who it's for, what it does, one fact, a way in. */
export function Shot({ i, pic, className = "" }: { i: number; pic: Pic; className?: string }) {
  const app = APPS[i]
  const [playing, setPlaying] = useState(false)
  return (
    <article className={`e-shot ${className}`}>
      <div className="e-pic" style={{ ["--r" as string]: `${pic.w} / ${pic.h}` }}>
        <Image src={pic.src} alt={app.alt} width={pic.w} height={pic.h} sizes={pic.sizes} quality={80} className={pic.small && "e-wide"} />
        {pic.small ? <Image src={pic.small} alt={app.alt} width={1200} height={1200} sizes="100vw" quality={80} className="e-small" /> : null}
        {playing ? <Demo app={app} className="e-demo" /> : null}
      </div>
      <div className="e-say">
        <h3>{app.name}</h3>
        <p><b>{app.who}.</b> {app.say}</p>
        <p className="e-fact">{app.cohort} capstone, {app.day}</p>
        <button type="button" className="e-watch" onClick={() => setPlaying(true)}><Play />Watch the demo<span className="vh"> of {app.name}</span></button>
      </div>
    </article>
  )
}

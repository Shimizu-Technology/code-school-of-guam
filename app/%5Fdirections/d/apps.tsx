"use client"

import Image from "next/image"
import { useState } from "react"
import { Clip } from "../_shared/clip"
import { Demo, Play } from "../_shared/demo"
import { APPS } from "../_shared/facts"

const STILL: Record<string, string> = { bluestar: "/directions/apps/bluestar-open.webp" }
const PHONE: Record<string, string> = { indecisive: "/directions/apps/indecisive-m.webp", "weekly-dish": "/directions/apps/weekly-dish-m.webp", "shared-shores": "/directions/apps/shared-shores-m.webp" }
const CLIP: Record<string, string> = { bluestar: "/directions/apps/bluestar-open.mp4", indecisive: "/directions/apps/indecisive.mp4" }

/** One large screen that changes what it holds. */
export function Apps() {
  const [at, setAt] = useState(0)
  const [playing, setPlaying] = useState(false)
  const app = APPS[at]
  return (
    <div className="d-apps">
      <div className="d-screen">
        {APPS.map((a, i) => (
          <div key={a.id} className="d-app" data-app={a.id} data-on={i === at || undefined} aria-hidden={i !== at}>
            <Image src={STILL[a.id] ?? a.src} alt={a.alt} fill sizes="(min-width: 1240px) 1200px, 100vw" quality={75} className={PHONE[a.id] && "d-wide"} />
            {PHONE[a.id] ? <Image src={PHONE[a.id]} alt={a.alt} fill sizes="100vw" quality={75} className="d-small" /> : null}
            {CLIP[a.id] ? <Clip src={CLIP[a.id]} poster={STILL[a.id] ?? a.src} on={i === at && !playing} /> : null}
          </div>
        ))}
        {playing ? <Demo app={app} className="d-demo" /> : null}
      </div>
      <div className="d-names" role="group" aria-label="Student apps">
        {APPS.map((a, i) => (
          <button key={a.id} type="button" aria-pressed={i === at} onClick={() => { setAt(i); setPlaying(false) }}>{a.name}</button>
        ))}
      </div>
      <div className="d-told" aria-live="polite">
        {APPS.map((a, i) => (
          <div key={a.id} data-on={i === at || undefined} aria-hidden={i !== at} inert={i !== at}>
            <p className="d-who">{a.who}</p>
            <p>{a.say}</p>
            <p className="d-fact">Shown at the {a.cohort} capstone, {a.day}</p>
            <button type="button" className="d-watch" onClick={() => setPlaying(true)}><Play />Watch the demo<span className="vh"> of {a.name}</span></button>
          </div>
        ))}
      </div>
    </div>
  )
}

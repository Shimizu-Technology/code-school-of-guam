"use client"

import Image from "next/image"
import { useEffect, useRef, useState } from "react"
import { APPS } from "./facts"

/** A graduate's app. The still swaps for the recording, at that demo, when someone asks for it. */
export function AppStill({ i, sizes, second }: { i: number; sizes: string; second?: React.ReactNode }) {
  const app = APPS[i]
  const [playing, setPlaying] = useState(false)
  const frame = useRef<HTMLIFrameElement>(null)
  useEffect(() => { if (playing) frame.current?.focus() }, [playing])
  return (
    <article className="app" data-i={i}>
      <div className="app-shot" style={{ ["--ratio" as string]: `${app.w} / ${app.h}` }}>
        <Image src={app.src} alt={app.alt} width={app.w} height={app.h} sizes={sizes} quality={75} />
        {playing ? (
          <iframe
            ref={frame}
            src={`https://www.youtube-nocookie.com/embed/${app.video}?autoplay=1&start=${app.start}`}
            title={`${app.name}, presented by its builder`}
            allow="autoplay; encrypted-media; picture-in-picture"
            allowFullScreen
          />
        ) : null}
      </div>
      <div className="app-say">
        {second}
        <h3>{app.name}</h3>
        <p>{app.say}</p>
        <button type="button" onClick={() => setPlaying(true)} aria-label={`Watch the ${app.name} demo`}>
          <svg viewBox="0 0 12 14" aria-hidden="true"><path d="M1 1v12l10-6z" fill="currentColor" /></svg>
          Watch the demo
        </button>
      </div>
    </article>
  )
}

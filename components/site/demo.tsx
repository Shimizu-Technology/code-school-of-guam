"use client"

import { useEffect, useRef } from "react"
import type { APPS } from "@/lib/facts"

/** The same moment on YouTube itself, for when the player here won't start. */
export const recording = (app: (typeof APPS)[number]) => `https://www.youtube.com/watch?v=${app.video}&t=${app.start}s`

/** The graduate's own demo, starting at their part of the class recording. Loads only when asked for. */
export function Demo({ app, className }: { app: (typeof APPS)[number]; className?: string }) {
  const frame = useRef<HTMLIFrameElement>(null)
  useEffect(() => { frame.current?.focus({ preventScroll: true }) }, [])
  return (
    <iframe
      ref={frame}
      className={className}
      src={`https://www.youtube-nocookie.com/embed/${app.video}?autoplay=1&start=${app.start}`}
      title={`${app.name}, presented by its builder`}
      allow="autoplay; encrypted-media; picture-in-picture"
      allowFullScreen
    />
  )
}

export const Play = () => <svg className="play" viewBox="0 0 12 14" width="11" height="13" aria-hidden="true"><path d="M1 1v12l10-6z" fill="currentColor" /></svg>

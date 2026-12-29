"use client"

import { useEffect, useRef } from "react"

/** A short silent clip of an app in use. Plays only on screen; reduced motion and data saver keep the still. */
export function Clip({ src, poster, on = true, className }: { src: string; poster: string; on?: boolean; className?: string }) {
  const video = useRef<HTMLVideoElement>(null)
  useEffect(() => {
    const v = video.current
    const c = (navigator as Navigator & { connection?: { saveData?: boolean } }).connection
    if (!v || !on || c?.saveData || matchMedia("(prefers-reduced-motion: reduce)").matches) { v?.pause(); return }
    const io = new IntersectionObserver(([e]) => { if (e.isIntersecting) v.play().catch(() => {}); else v.pause() }, { threshold: 0.25 })
    io.observe(v)
    return () => io.disconnect()
  }, [on])
  return <video ref={video} className={className} src={src} poster={poster} muted loop playsInline preload="none" aria-hidden="true" tabIndex={-1} />
}

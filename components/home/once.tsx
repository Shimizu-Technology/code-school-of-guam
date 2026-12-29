"use client"

import { useEffect, useRef } from "react"

/**
 * Plays one short change the first time it is well in view, and never again. The markup and the styles without
 * `data-wait` are the finished picture, so without JavaScript or with reduced motion nothing is missing.
 */
export function Once({ className, children }: { className: string; children: React.ReactNode }) {
  const box = useRef<HTMLDivElement>(null)
  useEffect(() => {
    const el = box.current!
    if (matchMedia("(prefers-reduced-motion: reduce)").matches || el.getBoundingClientRect().top < innerHeight) return
    el.dataset.wait = ""
    const watch = new IntersectionObserver(([e]) => {
      if (!e.isIntersecting) return
      delete el.dataset.wait
      watch.disconnect()
    }, { threshold: 0.9 })
    watch.observe(el)
    return () => { watch.disconnect(); delete el.dataset.wait }
  }, [])
  return <div ref={box} className={className}>{children}</div>
}

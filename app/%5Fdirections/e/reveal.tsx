"use client"

import Image from "next/image"
import { useCallback, useEffect, useRef, useState } from "react"
import { Clip } from "../_shared/clip"
import { APPS } from "../_shared/facts"

/**
 * Home.jsx as its author showed it at the capstone (Cohort 2 recording, 52:40), typed out
 * again so it's sharp. `y` is where on the app's page that line shows up, so the code sits
 * level with what it makes.
 */
const LINES = [
  { y: 0.032, code: [["t", "<StarryBackground />"]] },
  { y: 0.122, code: [["t", "<h1 "], ["a", "className="], ["s", "\"app-title\""], ["t", ">"], ["x", "BlueStar"], ["t", "</h1>"]] },
  { y: 0.212, code: [["t", "<p "], ["a", "className="], ["s", "\"app-subtitle\""], ["t", ">"], ["x", "Micronesian Wayfinding Navigator"], ["t", "</p>"]] },
  { y: 0.672, code: [["t", "<Compass "], ["a", "size="], ["s", "{660}"], ["t", " />"]] },
] as const
/** Where the line comes to rest: the whole app showing, with its code beside it. */
const REST = { phone: 0.25, wide: 0.42 }

/** Drag across: the graduate's code on one side, the app it makes on the other. */
export function Reveal() {
  const app = APPS[0]
  const box = useRef<HTMLDivElement>(null)
  const pane = useRef<HTMLDivElement>(null)
  const inner = useRef<HTMLDivElement>(null)
  const grip = useRef<HTMLDivElement>(null)
  const at = useRef(1)
  const frame = useRef(0)
  const drag = useRef<{ x: number; y: number; on: boolean; gap: number } | null>(null)
  const [value, setValue] = useState(REST.wide * 100)

  const place = useCallback((x: number) => {
    at.current = Math.min(1, Math.max(0, x))
    const w = box.current?.clientWidth ?? 0
    const px = at.current * w
    if (pane.current) pane.current.style.transform = `translate3d(${px}px,0,0)`
    if (inner.current) inner.current.style.transform = `translate3d(${-px}px,0,0)`
    if (grip.current) grip.current.style.transform = `translate3d(${px}px,0,0)`
  }, [])

  const glide = useCallback((to: number, ms: number, wait = 0) => {
    cancelAnimationFrame(frame.current)
    if (matchMedia("(prefers-reduced-motion: reduce)").matches) return place(to)
    const from = at.current
    let t0 = 0
    const tick = (t: number) => {
      t0 ||= t
      const k = Math.min(1, Math.max(0, t - t0 - wait) / ms)
      place(from + (to - from) * (1 - (1 - k) ** 4))
      if (k < 1) frame.current = requestAnimationFrame(tick)
    }
    frame.current = requestAnimationFrame(tick)
  }, [place])

  useEffect(() => {
    // Open on the code, then the app comes in and stops beside it. That shows the line moves.
    const rest = innerWidth < 640 ? REST.phone : REST.wide
    setValue(Math.round(rest * 100))
    place(0.97)
    glide(rest, 1700, 700)
    const ro = new ResizeObserver(() => place(at.current))
    if (box.current) ro.observe(box.current)
    return () => { ro.disconnect(); cancelAnimationFrame(frame.current) }
  }, [glide, place])

  const where = (e: React.PointerEvent) => {
    const r = box.current!.getBoundingClientRect()
    return (e.clientX - r.left) / r.width
  }
  return (
    <div className="e-reveal">
      <div
        ref={box} className="e-box"
        onPointerDown={(e) => {
          if (!e.isPrimary || e.button) return
          e.currentTarget.setPointerCapture(e.pointerId)
          drag.current = { x: e.clientX, y: e.clientY, on: false, gap: 0 }
        }}
        onPointerMove={(e) => {
          const d = drag.current
          if (!e.isPrimary || !d) return
          if (!d.on) {
            // wait for a sideways move, so a thumb scrolling past never moves the line
            const dx = Math.abs(e.clientX - d.x)
            if (dx < 5 || dx < Math.abs(e.clientY - d.y)) return
            d.on = true
            d.gap = at.current - where(e)
            cancelAnimationFrame(frame.current)
          }
          d.gap *= 0.82 // the line catches up with the finger
          place(where(e) + d.gap)
        }}
        onPointerUp={(e) => {
          const d = drag.current
          drag.current = null
          if (!d) return
          if (!d.on) glide(where(e), 420)
          setValue(Math.round((d.on ? at.current : where(e)) * 100))
        }}
        onPointerCancel={() => { drag.current = null }}
      >
        <div className="e-code" aria-label="The code for BlueStar’s home page" role="group">
          {LINES.map((line) => (
            <p key={line.y} style={{ top: `${line.y * 100}%` }}>
              <code>{line.code.map(([kind, text], i) => <span key={i} data-k={kind}>{text}</span>)}</code>
            </p>
          ))}
        </div>
        <div ref={pane} className="e-pane">
          <div ref={inner} className="e-app">
            <Image src="/directions/apps/bluestar-open.webp" alt={app.alt} width={1092} height={892} priority sizes="(min-width: 640px) 800px, 540px" quality={80} />
            <Clip src="/directions/apps/bluestar-open.mp4" poster="/directions/apps/bluestar-open.webp" />
          </div>
        </div>
        <input
          type="range" className="vh" min={0} max={100} step={5} value={value}
          aria-label="Move between BlueStar’s code and the app" aria-valuetext={value > 95 ? "All code" : value < 5 ? "All app" : `${value} percent code`}
          onChange={(e) => { const v = Number(e.target.value); setValue(v); cancelAnimationFrame(frame.current); place(v / 100) }}
        />
        <div ref={grip} className="e-grip" aria-hidden="true"><span><svg viewBox="0 0 24 12" width="24" height="12"><path d="M7 1 2 6l5 5M17 1l5 5-5 5" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" /></svg></span></div>
      </div>
      <p className="e-under">BlueStar’s home page, and the lines from Home.jsx that make it.</p>
    </div>
  )
}

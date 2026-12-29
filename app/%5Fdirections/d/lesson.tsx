"use client"

import { useCallback, useEffect, useRef, useState } from "react"
import { useMicroPython, type Answer } from "../_shared/use-micropython"
import { Editor, Line, Py, RunButton } from "./editor"

const USE = ["guam.py", "stars.txt"] as const
const MOST = 9 // 8 p.m. to 5 a.m.: the whole dark part of the night on that date
const program = (hours: string) => `from guam import stars, draw

# Change this number
hours = ${hours}
for star in stars:
    draw(star, hours * 15)
print(f"{hours} hours drawn")
`
const TINTS = ["#b9ccff", "#dfe8ff", "#fff6e6", "#ffdcae", "#ffbd8a"]
/** brightest first: [up to this magnitude, line width, opacity] */
const STEPS = [[1, 2.6, 1], [2, 2, 0.95], [3, 1.5, 0.82], [4, 1.15, 0.62], [9, 0.85, 0.42]] as const

const clock = (hours: number) => {
  const minutes = Math.round((20 + hours) * 60)
  const h = Math.floor(minutes / 60) % 24
  const m = minutes % 60
  const name = h === 0 && !m ? "midnight" : `${h % 12 || 12}${m ? `:${String(m).padStart(2, "0")}` : ""} ${h >= 12 ? "p.m." : "a.m."}`
  return name
}

/** Draws whatever trails Python hands back, easing from the last answer to the new one. */
function painter(canvas: HTMLCanvasElement, stars: { step: number; tint: number }[], trails: Float32Array) {
  const ctx = canvas.getContext("2d")!
  const n = trails.length / 4
  const now = new Float32Array(n)
  // each star's circle in pixels, and where its trail begins
  const mid = new Float32Array(n), rad = new Float32Array(n), x0 = new Float32Array(n), y0 = new Float32Array(n)
  let goal = trails
  let groups: { tint: number; step: number; ids: number[] }[] = []
  let w = 0, h = 0, scale = 1, left = 0, dpr = 1, frame = 0
  for (let i = 0; i < n; i++) now[i] = trails[i * 4 + 2]

  function measure() {
    const css = getComputedStyle(canvas)
    dpr = Math.min(window.devicePixelRatio || 1, 2)
    w = canvas.clientWidth
    h = canvas.clientHeight
    canvas.width = Math.round(w * dpr)
    canvas.height = Math.round(h * dpr)
    scale = parseFloat(css.getPropertyValue("--scale"))
    left = (parseFloat(css.getPropertyValue("--north")) / 100) * w
    const by = new Map<string, number[]>()
    for (let i = 0; i < n; i++) {
      const cy = trails[i * 4] * scale, r = trails[i * 4 + 1] * scale
      // skip circles that never cross the picture
      const dx = Math.max(-left, Math.min(0, w - left)), dy = Math.max(0, Math.min(h, cy)) - cy
      const farX = Math.max(left, w - left), farY = Math.max(Math.abs(cy), Math.abs(h - cy))
      if (Math.hypot(dx, dy) > r || Math.hypot(farX, farY) < r) continue
      const { step, tint } = stars[i]
      if (w < 600 && step === 4 && i % 2) continue
      mid[i] = cy
      rad[i] = r
      x0[i] = r * Math.cos(trails[i * 4 + 2])
      y0[i] = cy + r * Math.sin(trails[i * 4 + 2])
      const key = `${step}${tint}`
      by.set(key, [...(by.get(key) ?? []), i])
    }
    groups = [...by].map(([key, ids]) => ({ step: +key[0], tint: +key[1], ids }))
  }

  function paint() {
    ctx.setTransform(dpr, 0, 0, -dpr, left * dpr, h * dpr)
    ctx.clearRect(-left, 0, w, h)
    ctx.lineCap = "round"
    for (const { step, tint, ids } of groups) {
      const [, width, alpha] = STEPS[step]
      ctx.strokeStyle = ctx.fillStyle = TINTS[tint]
      ctx.globalAlpha = alpha
      ctx.lineWidth = width
      ctx.beginPath()
      for (const i of ids) {
        ctx.moveTo(x0[i], y0[i])
        ctx.arc(0, mid[i], rad[i], trails[i * 4 + 2], now[i])
      }
      ctx.stroke()
      // the star itself, at the end of its trail
      ctx.globalAlpha = Math.min(1, alpha + 0.25)
      ctx.beginPath()
      for (const i of ids) {
        const x = rad[i] * Math.cos(now[i]), y = mid[i] + rad[i] * Math.sin(now[i])
        if (step > 2) ctx.rect(x - width * 0.8, y - width * 0.8, width * 1.6, width * 1.6)
        else { ctx.moveTo(x + width, y); ctx.arc(x, y, width * 0.95, 0, 6.3) }
      }
      ctx.fill()
    }
  }

  function go(ease: number) {
    cancelAnimationFrame(frame)
    let last = performance.now()
    const tick = (t: number) => {
      const k = 1 - Math.exp(-(t - last) / ease)
      last = t
      let moving = false
      for (let i = 0; i < n; i++) {
        const d = goal[i * 4 + 3] - now[i]
        if (Math.abs(d) > 0.0008) { now[i] += d * k; moving = true } else now[i] = goal[i * 4 + 3]
      }
      paint()
      if (moving) frame = requestAnimationFrame(tick)
    }
    frame = requestAnimationFrame(tick)
  }

  const jump = () => { for (let i = 0; i < n; i++) now[i] = goal[i * 4 + 3]; paint() }
  measure()
  return {
    show(next: Float32Array, ease: number) { goal = next; if (ease) go(ease); else { cancelAnimationFrame(frame); jump() } },
    /** Back to bare stars, so the next answer draws the whole night again. */
    rewind() { for (let i = 0; i < n; i++) now[i] = trails[i * 4 + 2] },
    resize() { measure(); paint() },
    stop() { cancelAnimationFrame(frame) },
  }
}

type Last = { hours: string; how: "saved" | "run" | "drag" }

/** The first lesson: a program that draws the sky above it. Change one number, press Run. */
export function Lesson({ children, day }: { children: React.ReactNode; day: string }) {
  const canvas = useRef<HTMLCanvasElement>(null)
  const paint = useRef<ReturnType<typeof painter> | null>(null)
  const still = useRef(false)
  const how = useRef<Last["how"]>("saved")
  const [text, setText] = useState("3")
  const [last, setLast] = useState<Last>({ hours: "3", how: "saved" })
  const [out, setOut] = useState("3 hours drawn")
  const hours = Math.min(MOST, Math.max(0, Number.parseFloat(text) || 0))

  useEffect(() => {
    let gone = false
    let watch: ResizeObserver | undefined
    still.current = matchMedia("(prefers-reduced-motion: reduce)").matches
    // first.bin is this same program's answer for hours = 3, saved so the page needn't load Python to open.
    Promise.all([
      fetch("/directions/sky/stars.txt").then((r) => r.text()),
      fetch("/directions/sky/first.bin").then((r) => r.arrayBuffer()),
    ]).then(([list, first]) => {
      if (gone || !canvas.current) return
      const stars = list.trim().split("\n").map((line) => {
        const [, , mag, tint] = line.split(" ").map(Number)
        return { step: STEPS.findIndex(([m]) => mag < m), tint }
      })
      const trails = new Float32Array(first)
      const p = painter(canvas.current, stars, trails)
      paint.current = p
      p.show(trails, still.current ? 0 : 620)
      canvas.current.dataset.on = ""
      watch = new ResizeObserver(() => p.resize())
      watch.observe(canvas.current)
    }).catch(() => {})
    return () => { gone = true; watch?.disconnect(); paint.current?.stop() }
  }, [])

  const answer = useCallback((a: Answer) => {
    if (!a.ok || !a.trails) return
    const pressed = how.current === "run"
    if (pressed && !still.current) paint.current?.rewind()
    paint.current?.show(new Float32Array(a.trails), still.current ? 0 : pressed ? 420 : 90)
    const line = a.text.trim()
    setOut(line)
    setLast({ hours: line.split(" ")[0], how: how.current })
  }, [])
  const { status, run, start } = useMicroPython(USE, answer)

  const go = (value: number, by: Last["how"]) => {
    how.current = by
    setText(String(value))
    run(program(String(value)))
  }
  const waiting = Number.parseFloat(last.hours) !== hours
  const say = status === "failed" ? "Python didn’t load. Check your connection, then press Run again."
    : status === "loading" ? "Starting Python. Only the first run waits."
    : waiting ? `The sky still shows ${last.hours} hours. Press Run.`
    : last.how === "saved" ? "This program drew the sky. Change the 3 to any number from 0 to 9, then press Run."
    : hours === 0 ? "You ran it with zero hours, so nothing moved. Those are the stars at 8 p.m."
    : last.how === "drag" ? "Each time you move it, Python runs the whole program again, top to bottom."
    : `You ran a program. It took ${hours} ${hours === 1 ? "hour" : "hours"}, times 15, and turned every star ${hours * 15} degrees.`

  return (
    <section className="d-night d-hero">
      <div className="d-sky">
        <canvas ref={canvas} role="img" aria-label={`Star trails over the sea, looking north from Guam. ${last.hours} hours of stars turning around Polaris.`} />
        <p className="d-polaris"><span>Polaris</span></p>
      </div>
      <div className="d-wrap d-first">
        <div className="d-lead">{children}</div>
        <form className="d-lesson" onSubmit={(e) => { e.preventDefault(); go(hours, "run") }}>
          <Editor
            file="stars.py"
            label="Your first program"
            bar={
              <div className="d-bar-run">
                <RunButton busy={status === "loading"} />
                <output><span className="vh">Python printed: </span>{out}</output>
              </div>
            }
          >
            <Line n={1}><Py>from guam import stars, draw</Py></Line>
            <Line n={2} />
            <Line n={3}><Py># Change this number</Py></Line>
            <Line n={4} on>hours = <input
              inputMode="decimal" autoComplete="off" enterKeyHint="go" aria-label="hours, from 0 to 9" value={text} maxLength={4}
              style={{ width: `${Math.max(1, text.length) + 1.2}ch` }}
              onFocus={(e) => { start(); e.target.select() }}
              onChange={(e) => setText(e.target.value.replace(/[^\d.]/g, ""))}
              onBlur={() => { if (text !== String(hours)) setText(String(hours)) }} /></Line>
            <Line n={5}><Py>for star in stars:</Py></Line>
            <Line n={6}><Py>{"    draw(star, hours * 15)"}</Py></Line>
            <Line n={7}><Py>{'print(f"{hours} hours drawn")'}</Py></Line>
          </Editor>
          <p className="d-say" aria-live="polite" data-done={last.how !== "saved" || undefined}>{say}</p>
          <label className="d-slide">
            <span>Or drag it: 8 p.m. to {hours ? clock(hours) : "8 p.m."}</span>
            <input type="range" min={0} max={MOST} step={0.25} value={hours} aria-label="hours" aria-valuetext={`${hours} hours, 8 p.m. to ${clock(hours)}`}
              style={{ ["--at" as string]: hours / MOST }}
              onPointerDown={start} onFocus={start} onChange={(e) => go(Number(e.target.value), "drag")} />
          </label>
        </form>
        <div className="d-read">
          <p className="d-where">Guam’s northern sky on {day}, the night we plan to open Python Fundamentals.</p>
          <h2>You can already read this.</h2>
          <dl>
            <div><dt><Py># Change this number</Py></dt><dd>A note for people. Python skips it.</dd></div>
            <div><dt><Py>hours = 3</Py></dt><dd>Give a number a name, so you can use it again.</dd></div>
            <div><dt><Py>for star in stars:</Py></dt><dd>Take the stars one at a time, all 1,147 of them.</dd></div>
            <div><dt><Py>draw(star, hours * 15)</Py></dt><dd>Draw each one. The sky turns 15 degrees an hour.</dd></div>
          </dl>
        </div>
      </div>
    </section>
  )
}

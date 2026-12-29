"use client"

import { useCallback, useEffect, useRef, useState } from "react"
import { useMicroPython, type Answer } from "../_shared/use-micropython"
import { Py, RunButton } from "./editor"

const USE = ["guam.py", "stars.txt"] as const
const MOST = 9
const COLORS = ["starlight", "gold", "green", "rainbow"] as const
type Color = (typeof COLORS)[number]
const program = (hours: string, color: Color) => `from guam import stars, draw
# Change these two
hours = ${hours}
color = "${color}"
for star in stars:
    draw(star, hours * 15, color)
print(f"Hours drawn: {hours}")
`
const PAINTED: Record<Color, string> = {
  starlight: "Here, each star keeps its own color.",
  gold: "Here, every trail is gold.",
  green: "Here, every trail is green.",
  rainbow: "Here, ten colors circle Polaris.",
}
/** What guam.py's paint numbers look like: five real star colors, gold, green, then ten rainbow bands. */
const PAINTS = [
  "#b9ccff", "#dfe8ff", "#fff6e6", "#ffdcae", "#ffbd8a", "#ffc861", "#a9c98a",
  "#ff9d94", "#ffb37e", "#ffd07a", "#eedf84", "#c2e08c", "#8fdca6", "#7fd8cf", "#8cc8f5", "#a5b4ff", "#cfa8f5",
]
/** brightest first: [up to this magnitude, line width, opacity] */
const STEPS = [[1, 2.8, 1], [2, 2.2, 0.95], [3, 1.6, 0.84], [4, 1.2, 0.66], [9, 0.9, 0.46]] as const
/** One star in Python's answer: circle's middle, its radius, trail start, trail end, paint number. */
const SIZE = 5
const CLEAR_MS = 320
export type Hero = "a" | "b"

/** 2.5 → "10:30 p.m." The program starts at 8 p.m. */
const clock = (hours: number) => {
  const minutes = Math.round((20 + hours) * 60)
  const h = Math.floor(minutes / 60) % 24
  return `${h % 12 || 12}:${String(minutes % 60).padStart(2, "0")} ${h >= 12 ? "p.m." : "a.m."}`
}
const plural = (hours: number) => `${hours} ${hours === 1 ? "hour" : "hours"}`

interface Sweep { ms: number; tick: (part: number) => void; done: () => void }

/** Draws the trails Python hands back. It never works out a star's place itself. */
function painter(canvas: HTMLCanvasElement, steps: number[], first: Float32Array) {
  const ctx = canvas.getContext("2d")!
  const n = first.length / SIZE
  const begin = new Float32Array(n), now = new Float32Array(n), from = new Float32Array(n)
  // each star's circle in pixels, and where its trail begins
  const mid = new Float32Array(n), rad = new Float32Array(n), x0 = new Float32Array(n), y0 = new Float32Array(n)
  let goal = first, seen: number[] = []
  let groups: { paint: number; step: number; ids: number[] }[] = []
  let w = 0, h = 0, left = 0, dpr = 1, frame = 0, moved = false
  let clearing = false, next: (() => void) | null = null
  for (let i = 0; i < n; i++) begin[i] = now[i] = first[i * SIZE + 2]

  /** Fewer pixels while a phone's stars are moving, all of them once they stop. */
  function sharpen(most: number) {
    const want = Math.min(window.devicePixelRatio || 1, most)
    if (want === dpr) return
    dpr = want
    canvas.width = Math.round(w * dpr)
    canvas.height = Math.round(h * dpr)
  }

  function measure() {
    const css = getComputedStyle(canvas)
    w = canvas.clientWidth
    h = canvas.clientHeight
    dpr = 0
    sharpen(2)
    const scale = h * parseFloat(css.getPropertyValue("--fit"))
    left = (parseFloat(css.getPropertyValue("--north")) / 100) * w
    seen = []
    for (let i = 0; i < n; i++) {
      const cy = first[i * SIZE] * scale, r = first[i * SIZE + 1] * scale
      // skip circles that never cross the picture
      const dx = Math.max(-left, Math.min(0, w - left)), dy = Math.max(0, Math.min(h, cy)) - cy
      const farX = Math.max(left, w - left), farY = Math.max(Math.abs(cy), Math.abs(h - cy))
      if (Math.hypot(dx, dy) > r || Math.hypot(farX, farY) < r) continue
      mid[i] = cy
      rad[i] = r
      x0[i] = r * Math.cos(begin[i])
      y0[i] = cy + r * Math.sin(begin[i])
      seen.push(i)
    }
    sort()
  }

  /** Same brightness and same paint are drawn in one stroke. */
  function sort() {
    const by = new Map<string, { paint: number; step: number; ids: number[] }>()
    for (const i of seen) {
      const paint = goal[i * SIZE + 4], step = steps[i], key = `${step} ${paint}`
      const group = by.get(key)
      if (group) group.ids.push(i)
      else by.set(key, { paint, step, ids: [i] })
    }
    groups = [...by.values()]
  }

  /** `heads` makes the stars themselves brighter while they travel. */
  function paint(heads = 0) {
    sharpen(heads && w < 640 ? 1.5 : 2)
    ctx.setTransform(dpr, 0, 0, -dpr, left * dpr, h * dpr)
    ctx.clearRect(-left, 0, w, h)
    ctx.lineCap = "round"
    for (const { step, paint: color, ids } of groups) {
      const [, thin, alpha] = STEPS[step]
      // stars that haven't moved yet have no trail to be seen by, so they're a little larger
      const width = moved ? thin : thin * 1.45
      ctx.strokeStyle = ctx.fillStyle = PAINTS[color]
      ctx.globalAlpha = alpha
      ctx.lineWidth = width
      ctx.beginPath()
      for (const i of ids) {
        if (now[i] - begin[i] < 0.001) continue
        ctx.moveTo(x0[i], y0[i])
        ctx.arc(0, mid[i], rad[i], begin[i], now[i])
      }
      ctx.stroke()
      ctx.globalAlpha = Math.min(1, alpha + 0.25 + heads * 0.3)
      const size = width * (0.95 + heads * 0.55)
      ctx.beginPath()
      for (const i of ids) {
        const x = rad[i] * Math.cos(now[i]), y = mid[i] + rad[i] * Math.sin(now[i])
        if (step > 2) ctx.rect(x - size * 0.8, y - size * 0.8, size * 1.6, size * 1.6)
        else { ctx.moveTo(x + size, y); ctx.arc(x, y, size, 0, 6.3) }
      }
      ctx.fill()
    }
  }

  function run(ms: number, step: (part: number) => void, done: () => void) {
    cancelAnimationFrame(frame)
    let t0 = 0
    moved = true
    const tick = (t: number) => {
      t0 ||= t
      const part = Math.min(1, (t - t0) / ms)
      step(part)
      if (part < 1) frame = requestAnimationFrame(tick)
      else done()
    }
    frame = requestAnimationFrame(tick)
  }

  measure()
  return {
    /** The finished picture, at once or (for a drag) by easing from what's there now. */
    show(answer: Float32Array, ease = 0) {
      goal = answer
      clearing = false
      next = null
      sort()
      if (!ease) {
        cancelAnimationFrame(frame)
        for (let i = 0; i < n; i++) now[i] = goal[i * SIZE + 3]
        return paint()
      }
      from.set(now)
      run(ease, (part) => {
        const k = 1 - (1 - part) ** 3
        for (const i of seen) now[i] = from[i] + (goal[i * SIZE + 3] - from[i]) * k
        paint()
      }, () => {})
    },
    /** Run was pressed: pull every trail back to a bare point. */
    clear() {
      from.set(now)
      clearing = true
      next = null
      run(CLEAR_MS, (part) => {
        const k = (1 - part) ** 2
        for (const i of seen) now[i] = begin[i] + (from[i] - begin[i]) * k
        paint(Math.max(part, 0.01))
      }, () => { clearing = false; const go = next; next = null; go?.() })
    },
    /** Python answered: every star travels from its start to its end, all at once. */
    sweep(answer: Float32Array, { ms, tick, done }: Sweep) {
      const go = () => {
        goal = answer
        sort()
        run(ms, (part) => {
          // an even turn, eased only at the very start and end
          const k = part < 0.12 ? (part * part) / 0.2112 : part > 0.88 ? 1 - ((1 - part) * (1 - part)) / 0.2112 : (part - 0.06) / 0.88
          for (const i of seen) now[i] = begin[i] + (goal[i * SIZE + 3] - begin[i]) * k
          paint(part < 1 ? 1 : 0)
          tick(k)
        }, done)
      }
      if (clearing) next = go
      else go()
    },
    /** Before Python has loaded: the same trails, stretched to another number of hours. Python's answer replaces it. */
    stretch(part: number) {
      cancelAnimationFrame(frame)
      clearing = false
      next = null
      moved = part > 0
      for (let i = 0; i < n; i++) now[i] = begin[i] + (first[i * SIZE + 3] - begin[i]) * part
      paint()
    },
    resize() { if (canvas.clientWidth !== w || canvas.clientHeight !== h) { measure(); paint() } },
    stop() { cancelAnimationFrame(frame) },
  }
}

interface Drawn { hours: number; color: Color; line: string; how: "saved" | "run" | "drag" }

/**
 * The first lesson: one line of Python and a sky it draws. The first screen is only that. The whole
 * program, with the color, the slider and what it prints, reads on below and drives the same sky.
 * Two versions of the first screen. a: the sky is drawn, and you change the number.
 * b: the stars stand still at 8 p.m., and Run is what moves them.
 */
export function Lesson({ children, day, hero }: { children: React.ReactNode; day: string; hero: Hero }) {
  const quiet = hero === "b"
  const canvas = useRef<HTMLCanvasElement>(null)
  const time = useRef<HTMLSpanElement>(null)
  const sky = useRef<ReturnType<typeof painter> | null>(null)
  const shown = useRef<Float32Array | null>(null)
  const still = useRef(false)
  const how = useRef<Drawn["how"]>("saved")
  const entered = useRef(false)
  const [text, setText] = useState("3")
  const [color, setColor] = useState<Color>("starlight")
  const [phase, setPhase] = useState<"done" | "clearing" | "drawing">("done")
  const [last, setLast] = useState<Drawn>({ hours: 3, color: "starlight", line: "Hours drawn: 3", how: "saved" })
  /** [in a sentence, in a few words for the comment] */
  const [note, setNote] = useState<[string, string] | null>(null)
  const [tall, setTall] = useState(false)
  const settleSky = useRef(0)
  const finish = useRef<(() => void) | null>(null)
  const typed = text.trim() ? Number(text) : NaN
  const hours = Number.isNaN(typed) ? last.hours : Math.min(MOST, Math.max(0, typed))
  /** If the number had to change, say so. A first lesson never fixes your work in silence. */
  const settle = () => {
    if (text !== String(hours)) setText(String(hours))
    if (!text.trim() || Number.isNaN(typed)) setNote([`Not a number, so ${hours} is back.`, `not a number`])
    else if (typed !== hours) setNote([`It goes from 0 to ${MOST}, so I used ${hours}.`, `0 to ${MOST} only`])
  }

  useEffect(() => {
    let gone = false
    let watch: ResizeObserver | undefined
    const calm = matchMedia("(prefers-reduced-motion: reduce)")
    // Asked for less motion halfway through a visit, or a sweep: go straight to the finished sky.
    const heed = () => { still.current = calm.matches; if (calm.matches) { setTall(false); finish.current?.() } }
    still.current = calm.matches
    calm.addEventListener("change", heed)
    // first.bin is this same program's answer for hours = 3, saved so the page needn't load Python to open.
    Promise.all([
      fetch("/directions/sky/stars.txt").then((r) => r.text()),
      fetch("/directions/sky/first.bin").then((r) => r.arrayBuffer()),
    ]).then(([list, first]) => {
      if (gone || !canvas.current) return
      const steps = list.trim().split("\n").map((line) => STEPS.findIndex(([m]) => Number(line.split(" ")[2]) < m))
      const trails = new Float32Array(first)
      sky.current = painter(canvas.current, steps, trails)
      if (quiet) sky.current.stretch(0)
      else { shown.current = trails; sky.current.show(trails, still.current ? 0 : 1100) }
      canvas.current.dataset.on = ""
      watch = new ResizeObserver(() => sky.current?.resize())
      watch.observe(canvas.current)
    }).catch(() => {})
    return () => { gone = true; calm.removeEventListener("change", heed); clearTimeout(settleSky.current); watch?.disconnect(); sky.current?.stop() }
  }, [quiet])

  // page.tsx read the window's height before the first paint. Read it again when the width changes. A height-only
  // change on a phone is just the browser's bars, and must move nothing.
  useEffect(() => {
    const page = canvas.current!.closest<HTMLElement>("#content")!
    const read = () => page.style.setProperty("--win", `${innerHeight}px`)
    if (!page.style.getPropertyValue("--win")) read()
    let wide = innerWidth
    const fit = () => { if (innerWidth !== wide || matchMedia("(min-width: 960px) and (pointer: fine)").matches) { wide = innerWidth; read() } }
    addEventListener("resize", fit)
    return () => removeEventListener("resize", fit)
  }, [])

  const tell = (h: number) => { if (time.current) time.current.textContent = clock(h) }

  const answer = useCallback((a: Answer) => {
    if (!a.ok || !a.trails) return
    const trails = new Float32Array(a.trails)
    const line = a.text.trim()
    const drawn: Drawn = { hours: Number(line.match(/[\d.]+/)![0]), color: a.code.match(/color = "(\w+)"/)![1] as Color, line, how: how.current }
    const end = () => {
      finish.current = null
      shown.current = trails
      tell(drawn.hours)
      setLast(drawn)
      setPhase("done")
      settleSky.current = window.setTimeout(() => setTall(false), 1300)
    }
    if (drawn.how === "drag" || still.current) {
      sky.current?.show(trails, still.current ? 0 : 160)
      return end()
    }
    finish.current = () => { sky.current?.show(trails); end() }
    setPhase("drawing")
    // about two seconds; a longer night takes a little longer
    sky.current?.sweep(trails, { ms: drawn.hours ? 1300 + drawn.hours * 150 : 1, tick: (part) => tell(drawn.hours * part), done: end })
  }, [])
  const { status, run, start } = useMicroPython(USE, answer)

  // Python never arrived, so put back the sky that was there.
  useEffect(() => {
    if (status !== "failed") return
    if (shown.current) sky.current?.show(shown.current, still.current ? 0 : 400)
    else sky.current?.stretch(0)
    setPhase("done")
    setTall(false)
    tell(shown.current ? last.hours : 0)
  // eslint-disable-next-line react-hooks/exhaustive-deps -- only when loading fails
  }, [status])

  /** Clear the sky, run the whole program, and let its answer sweep back in. */
  const go = (value: number, paint: Color) => {
    how.current = "run"
    clearTimeout(settleSky.current)
    finish.current = null
    if (!still.current) { sky.current?.clear(); tell(0); setPhase("clearing") }
    run(program(String(value), paint))
  }
  const press = (form: HTMLFormElement) => {
    settle()
    // closes the phone's keyboard, so the sky isn't behind it. After Enter, focus waits on Run.
    if (entered.current) form.querySelector<HTMLButtonElement>(".d-run")?.focus({ preventScroll: true })
    else if (document.activeElement instanceof HTMLInputElement) document.activeElement.blur()
    entered.current = false
    go(hours, color)
    if (!still.current && !quiet) setTall(true)
  }
  // The slider moves in quarter hours. From a number like 1.11 it goes to the next quarter.
  const onQuarter = Number.isInteger(hours * 4)
  const drag = (at: number) => {
    const value = onQuarter ? at : (at > hours ? Math.ceil(at * 4) : Math.floor(at * 4)) / 4
    how.current = "drag"
    finish.current = null
    setTall(false)
    if (status !== "ready") { sky.current?.stretch(value / 3); setPhase("done"); tell(value) }
    setNote(null)
    setText(String(value))
    run(program(String(value), color))
  }
  const ran = !quiet || last.how !== "saved"
  const changed = last.hours !== hours || last.color !== color
  /** On phones the sky is pinned over the program. A control reached with the keyboard must not end up under it. */
  const clear = (e: React.FocusEvent) => {
    const at = e.target
    const top = canvas.current!.closest(".d-sky")!
    if (innerWidth >= 960 || !at.matches(":focus-visible")) return // a finger's page stays put
    requestAnimationFrame(() => {
      const under = top.getBoundingClientRect().bottom + 34 - at.getBoundingClientRect().top
      if (under > 0) window.scrollBy({ top: -under, behavior: "instant" })
    })
  }
  const waiting = status === "loading", lost = status === "failed"
  const busy = waiting || phase !== "done"
  // The one thing to say right now. Version a says it as a Python comment beside the line, b in the sentence above it.
  const aside = lost ? "didn’t load. Run it again" : waiting ? "starting Python" : busy ? "turning the sky"
    : note ? note[1] : (changed ? "now press Run" : last.how === "saved" ? "try 6" : last.how === "drag" ? "ran again" : "you ran Python")
  const under = lost ? "Python didn’t load. Press Run again." : waiting ? "Starting Python for the first time." : busy ? "Python is turning 1,147 stars."
    : note ? note[0] : (last.how === "saved" ? "Python and AI courses made on Guam." : changed ? "Press Run to see your change."
    : last.how === "drag" ? "Python ran it all again." : "You ran Python. Try another number.")
  const turned = Number((hours * 15).toFixed(2))

  const lead = (
    <div className="d-lead">
      {children}
      {quiet ? <p aria-live="polite">{under}</p> : <p>Python and AI courses made on Guam.</p>}
    </div>
  )
  return (
    <section className="d-night d-hero" data-hero={hero}>
      <div className="d-bench" data-tall={tall || undefined}>
        {quiet ? null : lead}
        <div className="d-sky">
          <div className="d-window">
            <div className="d-dome">
              <canvas ref={canvas} role="img" aria-label={ran ? `Star trails over the sea, looking north from Guam. ${plural(last.hours)} of stars turning around Polaris.` : "Stars over the sea at 8 p.m., looking north from Guam."} />
            </div>
          </div>
          <p className="d-clock" aria-hidden="true"><span ref={time}>{quiet ? "8:00 p.m." : "11:00 p.m."}</span></p>
        </div>
        {quiet ? lead : null}
        <form className="d-lesson" onFocus={clear} onSubmit={(e) => { e.preventDefault(); press(e.currentTarget) }}>
          <p className="d-one"><label><span>hours = </span><input
            inputMode="decimal" autoComplete="off" enterKeyHint="go" aria-label="hours, from 0 to 9" value={text} maxLength={4}
            style={{ width: `${Math.max(1, text.length) + 1.1}ch` }}
            onFocus={(e) => { start(); e.target.select() }}
            onKeyDown={(e) => { entered.current = e.key === "Enter" }}
            onChange={(e) => { setText(e.target.value.replace(/[^\d.-]/g, "")); setNote(null) }}
            onBlur={settle} /></label>{quiet ? null : <span className="d-aside" aria-live="polite"># {aside}</span>}</p>
          <RunButton busy={waiting} onPointerDown={start} />
        </form>
        <div className="d-read" onFocus={clear}>
          <h2>You can already read this.</h2>
          <p>It’s the whole program: seven lines. Change it here and the sky follows.</p>
          <dl>
            <div><dt><Py>from guam import stars, draw</Py></dt><dd>Bring in two things we made for this page: Guam’s stars and a tool to draw them.</dd></div>
            <div><dt><Py># Change these two</Py></dt><dd>A note for people. Python skips it.</dd></div>
            <div><dt>hours = <b className="d-yours">{hours}</b></dt><dd>Give a number a name, so you can use it again.
              <input className="d-slide" type="range" min={0} max={MOST} step={onQuarter ? 0.25 : 0.01} value={hours} aria-label="hours" aria-valuetext={`${plural(hours)}, 8 p.m. to ${clock(hours)}`}
                style={{ ["--at" as string]: hours / MOST }}
                onPointerDown={start} onFocus={start} onChange={(e) => drag(Number(e.target.value))} /></dd></div>
            <div className="d-paint"><dt>color = <span data-k="s">&quot;</span><select
              aria-label="color of the trails" value={color} style={{ width: `${color.length + 3.2}ch` }}
              onFocus={start} onPointerDown={start} onChange={(e) => { const c = e.target.value as Color; setColor(c); setNote(null); go(hours, c) }}>
              {COLORS.map((c) => <option key={c}>{c}</option>)}
            </select><span data-k="s">&quot;</span></dt><dd>Words go in quotes. {PAINTED[color]}</dd></div>
            <div><dt><Py>for star in stars:</Py></dt><dd>Take the stars one at a time, all{"\u00a0"}1,147.</dd></div>
            <div className="d-turn"><dt><Py>{"    draw(star, hours * 15, color)"}</Py></dt><dd>Draw each one. The sky turns 15 degrees an hour, so {plural(hours)} is {turned}{"\u00a0"}degrees.</dd></div>
            <div><dt><Py>{'print(f"Hours drawn: {hours}")'}</Py></dt><dd>Say what it did. <samp data-old={(changed && !busy) || undefined}>{lost ? "Python didn’t load. Try again." : waiting ? "Starting Python…" : !ran && !busy ? "Not run yet" : busy ? "\u00a0" : last.line}</samp></dd></div>
          </dl>
          <p className="d-where">This is Guam’s northern sky on the night of {day}, the day we plan to open Python Fundamentals.</p>
        </div>
      </div>
    </section>
  )
}

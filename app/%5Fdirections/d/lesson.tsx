"use client"

import { useCallback, useEffect, useRef, useState } from "react"
import { useMicroPython, type Answer } from "../_shared/use-micropython"
import { Editor, Line, Py, RunButton } from "./editor"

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
  let w = 0, h = 0, left = 0, dpr = 1, frame = 0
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
    const scale = parseFloat(css.getPropertyValue("--scale"))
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
      const [, width, alpha] = STEPS[step]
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
      for (let i = 0; i < n; i++) now[i] = begin[i] + (first[i * SIZE + 3] - begin[i]) * part
      paint()
    },
    resize() { if (canvas.clientWidth !== w) { measure(); paint() } },
    stop() { cancelAnimationFrame(frame) },
  }
}

interface Drawn { hours: number; color: Color; line: string; how: "saved" | "run" | "drag" }

/** The first lesson: a program that draws the sky above it. Change something, press Run. */
export function Lesson({ children, day }: { children: React.ReactNode; day: string }) {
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
  const [note, setNote] = useState("")
  const [whole, setWhole] = useState(false)
  const [tall, setTall] = useState(false)
  const settleSky = useRef(0)
  const finish = useRef<(() => void) | null>(null)
  const typed = text.trim() ? Number(text) : NaN
  const hours = Number.isNaN(typed) ? last.hours : Math.min(MOST, Math.max(0, typed))
  /** If the number had to change, say so. A first lesson never fixes your work in silence. */
  const settle = () => {
    if (text !== String(hours)) setText(String(hours))
    if (!text.trim()) setNote(`The number was missing, so I put ${hours} back.`)
    else if (Number.isNaN(typed)) setNote(`“${text}” isn’t a number, so I put ${hours} back.`)
    else if (typed !== hours) setNote(`This sky goes from 0 to ${MOST} hours, so I used ${hours}.`)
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
      shown.current = trails
      sky.current = painter(canvas.current, steps, trails)
      sky.current.show(trails, still.current ? 0 : 1100)
      canvas.current.dataset.on = ""
      watch = new ResizeObserver(() => sky.current?.resize())
      watch.observe(canvas.current)
    }).catch(() => {})
    return () => { gone = true; calm.removeEventListener("change", heed); clearTimeout(settleSky.current); watch?.disconnect(); sky.current?.stop() }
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
      settleSky.current = window.setTimeout(() => setTall(false), 1100)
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
    if (status !== "failed" || !shown.current) return
    sky.current?.show(shown.current, still.current ? 0 : 400)
    setPhase("done")
    setTall(false)
    tell(last.hours)
  // eslint-disable-next-line react-hooks/exhaustive-deps -- only when loading fails
  }, [status])

  const press = (form: HTMLFormElement) => {
    how.current = "run"
    settle()
    // closes the phone's keyboard, so the sky isn't behind it. After Enter, focus waits on Run.
    if (entered.current) form.querySelector<HTMLButtonElement>(".d-run")?.focus({ preventScroll: true })
    else if (document.activeElement instanceof HTMLInputElement) document.activeElement.blur()
    entered.current = false
    clearTimeout(settleSky.current)
    finish.current = null
    if (!still.current) { sky.current?.clear(); tell(0); setPhase("clearing"); setTall(true) }
    run(program(String(hours), color))
  }
  // The slider moves in quarter hours. From a number like 1.11 it goes to the next quarter.
  const onQuarter = Number.isInteger(hours * 4)
  const drag = (at: number) => {
    const value = onQuarter ? at : (at > hours ? Math.ceil(at * 4) : Math.floor(at * 4)) / 4
    how.current = "drag"
    finish.current = null
    setTall(false)
    if (status !== "ready") { sky.current?.stretch(value / 3); setPhase("done"); tell(value) }
    setNote("")
    setText(String(value))
    run(program(String(value), color))
  }
  const changed = last.hours !== hours || last.color !== color
  /** The sky is pinned on phones. A control reached with the keyboard must not end up under it. */
  const clear = (e: React.FocusEvent) => {
    const top = e.currentTarget.parentElement!.querySelector(".d-sky")!
    if (getComputedStyle(top).position !== "sticky") return
    const at = e.target
    requestAnimationFrame(() => {
      const under = top.getBoundingClientRect().bottom + 14 - at.getBoundingClientRect().top
      if (under > 0 && top.getBoundingClientRect().top <= 0) window.scrollBy({ top: -under, behavior: "instant" })
    })
  }
  const inColor = { starlight: "", gold: ", in gold", green: ", in green", rainbow: ", in rainbow colors" }[last.color]
  const say = status === "failed" ? "Python didn’t load. Check your connection, then press Run again."
    : status === "loading" ? "Starting Python. Only the first run waits."
    : phase === "clearing" ? "Python is running your program."
    : phase === "drawing" ? "Python worked out where all 1,147 stars go. Watch them get there."
    : changed ? `${note || "That’s your change."} Press Run to see it.`
    : last.how === "saved" ? note || "This program drew that sky. Change the number or the color, then press Run."
    : last.hours === 0 ? `${note || "You ran it with zero hours, so nothing moved."} Those are the stars at 8 p.m.`
    : last.how === "drag" ? "Each time you move it, Python runs the whole program again, top to bottom."
    : `${note || "You ran a program."} ${plural(last.hours)} times 15 turned every star ${Number((last.hours * 15).toFixed(2))} degrees${inColor}.`

  return (
    <section className="d-night d-hero">
      <div className="d-wrap d-first">
        <div className="d-bench" data-tall={tall || undefined}>
          <div className="d-lead">
            {children}
            <p>Python and AI courses made on Guam. <span>{last.how === "saved" ? "Change the 3 to 6 and press Run." : "Try another number or color."}</span></p>
          </div>
          <div className="d-sky">
            <div className="d-window">
              <div className="d-dome">
                <canvas ref={canvas} role="img" aria-label={`Star trails over the sea, looking north from Guam. ${plural(last.hours)} of stars turning around Polaris.`} />
              </div>
              <p className="d-polaris"><span>Polaris</span></p>
            </div>
            <p className="d-strip"><span className="d-clock" aria-hidden="true" ref={time}>11:00 p.m.</span><span>Looking north from Guam</span></p>
          </div>
          <form className="d-lesson" data-phase={phase} data-whole={whole || undefined} onFocus={clear} onSubmit={(e) => { e.preventDefault(); press(e.currentTarget) }}>
            <Editor
              file="stars.py"
              label="Your first program"
              run={<><button type="button" className="d-whole" aria-expanded={whole} onClick={() => setWhole(!whole)}>{whole ? "Show less" : <><span>Show all</span><span>All</span> 7 lines</>}</button><RunButton busy={status === "loading"} /></>}
              bar={<p className="d-prints"><span>It prints</span><samp>{phase === "done" ? last.line : "\u00a0"}</samp></p>}
            >
              <Line n={1}><Py>from guam import stars, draw</Py></Line>
              <Line n={2}><Py># Change these two</Py></Line>
              <Line n={3} on>hours = <input
                inputMode="decimal" autoComplete="off" enterKeyHint="go" aria-label="hours, from 0 to 9" value={text} maxLength={4}
                style={{ width: `${Math.max(1, text.length) + 1.2}ch` }}
                onFocus={(e) => { start(); e.target.select() }}
                onKeyDown={(e) => { entered.current = e.key === "Enter" }}
                onChange={(e) => { setText(e.target.value.replace(/[^\d.-]/g, "")); setNote("") }}
                onBlur={settle} /></Line>
              <Line n={4} on>color = <span data-k="s">&quot;</span><select
                aria-label="color of the trails" value={color} style={{ width: `${color.length + 3.2}ch` }}
                onFocus={start} onChange={(e) => setColor(e.target.value as Color)}>
                {COLORS.map((c) => <option key={c}>{c}</option>)}
              </select><span data-k="s">&quot;</span></Line>
              <Line n={5} live={phase === "drawing"}><Py>for star in stars:</Py></Line>
              <Line n={6} live={phase === "drawing"}><Py>{"    draw(star, hours * 15, color)"}</Py></Line>
              <Line n={7}><Py>{'print(f"Hours drawn: {hours}")'}</Py></Line>
            </Editor>
            <p className="d-say" aria-live="polite" data-done={last.how !== "saved" || undefined}>{say}</p>
            <label className="d-slide">
              <span>Or drag it: 8 p.m. to {clock(hours).replace(":00", "")}</span>
              <input type="range" min={0} max={MOST} step={onQuarter ? 0.25 : 0.01} value={hours} aria-label="hours" aria-valuetext={`${plural(hours)}, 8 p.m. to ${clock(hours)}`}
                style={{ ["--at" as string]: hours / MOST }}
                onPointerDown={start} onFocus={start} onChange={(e) => drag(Number(e.target.value))} />
            </label>
            <p className="d-where">This is Guam’s northern sky on the night of {day}, the day we plan to open Python Fundamentals.</p>
          </form>
        </div>
        <div className="d-read">
          <h2>You can already read this.</h2>
          <dl>
            <div><dt><Py>from guam import stars, draw</Py></dt><dd>Bring in two things we made for this page: Guam’s stars and a tool to draw them.</dd></div>
            <div className="d-wide"><dt><Py># Change these two</Py></dt><dd>A note for people. Python skips it.</dd></div>
            <div><dt><Py>{`hours = ${last.hours}`}</Py></dt><dd>Give a number a name, so you can use it again.</dd></div>
            <div className="d-paint"><dt><Py>{`color = "${last.color}"`}</Py></dt><dd>Words go in quotes. {PAINTED[last.color]}</dd></div>
            <div><dt><Py>for star in stars:</Py></dt><dd>Take the stars one at a time, all{"\u00a0"}1,147.</dd></div>
            <div><dt><Py>draw(star, hours * 15, color)</Py></dt><dd>Draw each one. The sky turns 15 degrees an hour.</dd></div>
          </dl>
        </div>
      </div>
    </section>
  )
}

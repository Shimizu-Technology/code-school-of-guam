"use client"

import { useCallback, useEffect, useRef, useState } from "react"
import { PYTHON_BRIEF, useMicroPython, type Answer } from "@/components/site/use-micropython"
import { Py, RunButton } from "./editor"

const USE = ["guam.py", "stars.txt"] as const
const MOST = 9
/** "" is the program as it opens: draw is told no color, so every star keeps its own. */
const COLORS = ["", "gold", "green", "rainbow"] as const
type Color = (typeof COLORS)[number]
/** The comment beside the number. It says what to try, then what fits. */
const hint = (hours: number) => (hours === 3 ? "# try 6" : `# 0 to ${MOST}`)
/** The program on the page, character for character. These strings are both what is shown and what Python runs. */
const IMPORT = "from guam import stars, draw"
const LOOP = "for star in stars:"
const body = (color: Color) => `    draw(star, hours${color && `, "${color}"`})`
const program = (hours: number, color: Color) => `${IMPORT}
hours = ${hours}  ${hint(hours)}
${LOOP}
${body(color)}
`
const PAINTED: Record<Color, string> = {
  "": "Each star keeps its own color.",
  gold: "Now every trail is gold.",
  green: "Now every trail is green.",
  rainbow: "Now ten colors circle Polaris.",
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
/** how strong the pencil lines are, next to a drawn trail */
const PLAN = 0.24
const CLEAR_MS = 420
/** how long the `hours` line stays lit before the stars start to turn */
const BEAT_MS = 380
const wait = (ms: number) => new Promise<void>((done) => setTimeout(done, ms))

/** 2.5 → "10:30 p.m." The program starts at 8 p.m. */
const clock = (hours: number) => {
  const minutes = Math.round((20 + hours) * 60)
  const h = Math.floor(minutes / 60) % 24
  return `${h % 12 || 12}:${String(minutes % 60).padStart(2, "0")} ${h >= 12 ? "p.m." : "a.m."}`
}
const plural = (hours: number) => `${hours} ${hours === 1 ? "hour" : "hours"}`

/** Part of the picture to fade out: from this point, where nothing is left, to this one, where all of it is. */
type Fade = [x0: number, y0: number, x1: number, y1: number, gone?: number]

interface Sweep { ms: number; tick: (part: number) => void; done: () => void }

/** Draws the trails Python hands back. It never works out a star's place itself. */
function painter(canvas: HTMLCanvasElement, steps: number[], first: Float32Array, fade: () => Fade[]) {
  const ctx = canvas.getContext("2d")!
  const n = first.length / SIZE
  const begin = new Float32Array(n), now = new Float32Array(n), from = new Float32Array(n)
  // each star's circle in pixels, and where its trail begins
  const mid = new Float32Array(n), rad = new Float32Array(n), x0 = new Float32Array(n), y0 = new Float32Array(n)
  let goal = first, seen: number[] = []
  let groups: { paint: number; step: number; ids: number[] }[] = []
  let w = 0, h = 0, left = 0, dpr = 1, frame = 0, fades: Fade[] = [], moved = false, planned = 0, aim = first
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
    fades = fade()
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
      if (planned) {
        // where each star is about to go, as faint as a pencil line
        ctx.globalAlpha = alpha * PLAN
        ctx.lineWidth = thin
        ctx.beginPath()
        for (const i of ids) {
          ctx.moveTo(x0[i], y0[i])
          ctx.arc(0, mid[i], rad[i], begin[i], begin[i] + (aim[i * SIZE + 3] - begin[i]) * planned)
        }
        ctx.stroke()
      }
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
        ctx.moveTo(x + size, y)
        ctx.arc(x, y, size, 0, 6.3)
      }
      ctx.fill()
      if (moved || step > 1) continue
      // the brightest stars glow a little while they stand still
      ctx.globalAlpha = 0.34
      for (const i of ids) {
        const x = rad[i] * Math.cos(now[i]), y = mid[i] + rad[i] * Math.sin(now[i]), far = size * 4.5
        const glow = ctx.createRadialGradient(x, y, size * 0.8, x, y, far)
        glow.addColorStop(0, PAINTS[color])
        glow.addColorStop(0.35, PAINTS[color] + "44")
        glow.addColorStop(1, PAINTS[color] + "00")
        ctx.fillStyle = glow
        ctx.fillRect(x - far, y - far, far * 2, far * 2)
      }
    }
    soften()
  }

  /** Rub the drawing out before it reaches any words. The night behind the canvas carries on unbroken. */
  function soften() {
    if (!fades.length) return
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0)
    ctx.globalCompositeOperation = "destination-out"
    ctx.globalAlpha = 1
    for (const [xa, ya, xb, yb, gone = 1] of fades) {
      const edge = ctx.createLinearGradient(xa, ya, xb, yb)
      // eased at both ends, so no edge shows
      for (const [at, k] of [[0, 1], [0.25, 0.84], [0.5, 0.5], [0.75, 0.16], [1, 0]]) edge.addColorStop(at, `rgb(0 0 0 / ${k * gone})`)
      ctx.fillStyle = edge
      ctx.fillRect(0, 0, w + 1, h + 1) // the canvas can be a fraction of a pixel larger than its box
    }
    ctx.globalCompositeOperation = "source-over"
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
    /** Pencil in the night the number asks for: 1 is three hours, 0 rubs it out. */
    plan(part: number) { aim = first; planned = part; paint() },
    /** The finished picture, at once or (for a drag) by easing from what's there now. */
    show(answer: Float32Array, ease = 0) {
      goal = answer
      sort()
      if (!ease) {
        cancelAnimationFrame(frame)
        moved = true
        planned = 0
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
    clear(done: () => void) {
      from.set(now)
      run(CLEAR_MS, (part) => {
        const k = (1 - part) ** 2
        for (const i of seen) now[i] = begin[i] + (from[i] - begin[i]) * k
        paint(Math.max(part, 0.01))
      }, done)
    },
    /** Python answered: every star travels from its start to its end, all at once. */
    sweep(answer: Float32Array, { ms, tick, done }: Sweep) {
      goal = aim = answer
      planned = 1
      sort()
      run(ms, (part) => {
        if (part === 1) planned = 0
        // an even turn, eased only at the very start and end
        const k = part < 0.12 ? (part * part) / 0.2112 : part > 0.88 ? 1 - ((1 - part) * (1 - part)) / 0.2112 : (part - 0.06) / 0.88
        for (const i of seen) now[i] = begin[i] + (goal[i * SIZE + 3] - begin[i]) * k
        paint(part < 1 ? 1 : 0)
        tick(k)
      }, done)
    },
    /** Before Python has loaded: the same trails, stretched to another number of hours. Python's answer replaces it. */
    stretch(part: number) {
      cancelAnimationFrame(frame)
      moved = part > 0
      planned = 0
      for (let i = 0; i < n; i++) now[i] = begin[i] + (first[i * SIZE + 3] - begin[i]) * part
      paint()
    },
    resize() { if (canvas.isConnected && (canvas.clientWidth !== w || canvas.clientHeight !== h)) { measure(); paint() } },
    stop() { cancelAnimationFrame(frame) },
  }
}

/** How long the picture of the stars may take. After that it counts as not loaded, and the next Run asks again. */
export const PICTURE_LIMIT_MS = 20_000

/** Where the sky has to be empty: behind the headline and, above all, behind the code. */
function around(canvas: HTMLCanvasElement): Fade[] {
  const sky = canvas.getBoundingClientRect(), bench = canvas.closest(".d-bench")!
  const { bottom } = bench.querySelector(".d-lead")!.getBoundingClientRect()
  if (innerWidth < 960) return [[0, bottom - sky.top - 8, 0, bottom - sky.top + 64, 0.9], [0, sky.height - 8, 0, sky.height - 84]]
  const { right } = bench.querySelector(".d-first")!.getBoundingClientRect()
  return [[right - 10, 0, right + 150, 0], [0, 60, 0, 150], [0, sky.height - 12, 0, sky.height - 110]]
}

interface Drawn { hours: number; color: Color; how: "saved" | "run" | "drag" }

/**
 * The first lesson: four lines of Python and the sky they draw. Run lights each line as it happens, and the
 * loop stays lit while the stars turn. Further down, the same program again as what each part does.
 * The sky is clear in the middle and the code stands under it, where the night goes dark.
 */
export function Lesson({ children, day }: { children: React.ReactNode; day: string | null }) {
  const canvas = useRef<HTMLCanvasElement>(null)
  const slide = useRef<HTMLInputElement>(null)
  const time = useRef<HTMLSpanElement>(null)
  const form = useRef<HTMLFormElement>(null)
  const sky = useRef<ReturnType<typeof painter> | null>(null)
  const shown = useRef<Float32Array | null>(null)
  /** Whether the star picture is up. Python can finish before it is, and then the reply must not claim a sky nobody sees. */
  const [picture, setPicture] = useState<"coming" | "up" | "missing">("coming")
  const fetchPicture = useRef(() => {})
  const still = useRef(false)
  const how = useRef<Drawn["how"]>("saved")
  const entered = useRef(false)
  /** The program Run is waiting on. An answer to any other one comes too late and is dropped. */
  const wanted = useRef("")
  /** What was in the box when Run was pressed. Leaving the box tidies it, and that can happen before the click does. */
  const held = useRef<string | null>(null)
  const [text, setText] = useState("3")
  const [color, setColor] = useState<Color>("")
  /** The line Python is on: 1 the import, 2 the number, 3 the loop. 0 when nothing is running. */
  const [line, setLine] = useState(0)
  const [last, setLast] = useState<Drawn>({ hours: 3, color: "", how: "saved" })
  const [note, setNote] = useState("")
  /** Goes up with every run, so an older one that is still playing knows to stop. */
  const turn = useRef(0)
  const cleared = useRef<Promise<void>>(Promise.resolve())
  const finish = useRef<(() => void) | null>(null)
  /** The last number that worked. It comes back if the box is left empty. */
  const [kept, setKept] = useState(3)
  /** The number to use for what was typed. If it had to change, say so: a first lesson never fixes your work in silence. */
  const read = (raw: string) => {
    const typed = raw.trim() ? Number(raw) : NaN
    if (Number.isNaN(typed)) return { hours: kept, lost: true, say: `${raw.trim() ? "That wasn’t a number" : "The box was empty"}, so ${kept} is back.` }
    const hours = Math.min(MOST, Math.max(0, typed))
    return { hours, lost: false, say: hours === typed ? "" : `It goes from 0 to ${MOST}, so I used ${hours}.` }
  }
  const { hours } = read(text)

  useEffect(() => {
    let gone = false
    let watch: ResizeObserver | undefined
    const calm = matchMedia("(prefers-reduced-motion: reduce)")
    // Asked for less motion halfway through a visit, or a sweep: go straight to the finished sky.
    const heed = () => { still.current = calm.matches; if (calm.matches) finish.current?.() }
    still.current = calm.matches
    calm.addEventListener("change", heed)
    const get = (file: string, signal: AbortSignal) => fetch(`/python/${file}`, { signal }).then((r) => { if (!r.ok) throw new Error(`${file}: ${r.status}`); return r })
    let asking: AbortController | null = null
    // first.bin is this same program's answer for hours = 3, saved so the page needn't load Python to open.
    // If either file doesn't come, or takes too long, the next Run asks again.
    fetchPicture.current = () => {
      if (asking || sky.current) return
      const ask = asking = new AbortController()
      const late = setTimeout(() => ask.abort(), PICTURE_LIMIT_MS)
      setPicture("coming")
      Promise.all([get("stars.txt", ask.signal).then((r) => r.text()), get("first.bin", ask.signal).then((r) => r.arrayBuffer())]).then(([list, first]) => {
        if (gone || !canvas.current) return
        const steps = list.trim().split("\n").map((l) => STEPS.findIndex(([m]) => Number(l.split(" ")[2]) < m))
        sky.current = painter(canvas.current, steps, new Float32Array(first), () => around(canvas.current!))
        // Python may have answered already. Its sky is the one to show, not the one the page opens with.
        if (shown.current) sky.current.show(shown.current)
        else sky.current.plan(1)
        setPicture("up")
        canvas.current.dataset.on = ""
        watch = new ResizeObserver(() => sky.current?.resize())
        watch.observe(canvas.current)
      }).catch(() => { if (!gone) setPicture("missing") }).finally(() => { clearTimeout(late); asking = null })
    }
    fetchPicture.current()
    // eslint-disable-next-line react-hooks/exhaustive-deps -- a counter, not a node
    return () => { gone = true; asking?.abort(); turn.current++; calm.removeEventListener("change", heed); watch?.disconnect(); sky.current?.stop(); sky.current = null }
  }, [])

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

  // On phones, the slider leaves before only a sliver of its round handle shows under the pinned sky.
  useEffect(() => {
    const at = slide.current!, top = canvas.current!.closest(".d-sky")!
    const watch = new IntersectionObserver(([e]) => {
      const under = innerWidth < 960 && e.intersectionRatio < 0.9 && e.boundingClientRect.top < e.rootBounds!.top
      at.toggleAttribute("data-under", under && getComputedStyle(top).position === "sticky")
    }, { rootMargin: "-206px 0px 0px", threshold: [0, 0.3, 0.6, 0.9, 1] })
    watch.observe(at)
    return () => watch.disconnect()
  }, [])

  const tell = (h: number) => { if (time.current) time.current.textContent = clock(h) }

  /** Python has answered. Walk through its lines, and let the loop turn the sky. */
  const answer = useCallback(async (a: Answer) => {
    if (!a.trails || (how.current === "run" && a.code !== wanted.current)) return
    const trails = new Float32Array(a.trails)
    const drawn: Drawn = { hours: Number(a.code.match(/hours = ([\d.]+)/)![1]), color: (a.code.match(/"(\w+)"/)?.[1] ?? "") as Color, how: how.current }
    const id = ++turn.current
    const end = () => {
      finish.current = null
      shown.current = trails
      tell(drawn.hours)
      setLast(drawn)
      setLine(0)
    }
    if (drawn.how === "drag") {
      sky.current?.show(trails, still.current ? 0 : 160)
      return end()
    }
    finish.current = () => { turn.current++; sky.current?.show(trails); end() }
    await cleared.current
    if (id !== turn.current) return
    setLine(2)
    await wait(BEAT_MS)
    if (id !== turn.current) return
    setLine(3)
    if (still.current || !sky.current) {
      sky.current?.show(trails)
      tell(drawn.hours)
      await wait(900)
      if (id !== turn.current) return
      sky.current?.show(trails) // the picture may have come in while we waited
      return end()
    }
    // about two seconds; a longer night takes a little longer
    sky.current.sweep(trails, { ms: drawn.hours ? 1300 + drawn.hours * 150 : 500, tick: (part) => tell(drawn.hours * part), done: end })
  }, [])
  const { status, waiting: loading, run, start } = useMicroPython(USE, answer)

  // Python never arrived, or never finished, so put back the sky that was there.
  useEffect(() => {
    if (loading || !PYTHON_BRIEF[status]) return
    turn.current++
    if (shown.current) sky.current?.show(shown.current, still.current ? 0 : 400)
    else { sky.current?.stretch(0); sky.current?.plan(hours / 3) }
    setLine(0)
    tell(shown.current ? last.hours : 0)
  // eslint-disable-next-line react-hooks/exhaustive-deps -- only when Python fails
  }, [status])

  /** On a phone, the code and the reply have to be on screen while they happen. Comes back up only if they aren't. */
  const comeBack = () => {
    const code = form.current?.querySelector(".d-prog")
    if (innerWidth >= 960 || !code) return
    const pinned = parseFloat(getComputedStyle(code).getPropertyValue("--keep"))
    const most = Math.max(0, code.getBoundingClientRect().top + scrollY - pinned - 12)
    if (scrollY > most) scrollTo({ top: most, behavior: still.current ? "instant" : "smooth" })
  }
  /** Clear the sky, run the whole program, and let its answer sweep back in. */
  const go = (value: number, paint: Color) => {
    fetchPicture.current()
    how.current = "run"
    wanted.current = program(value, paint)
    turn.current++
    finish.current = null
    setKept(value)
    sky.current?.plan(value / 3)
    cleared.current = still.current || !sky.current ? wait(260) : new Promise<void>((done) => sky.current!.clear(done))
    if (!still.current) tell(0)
    setLine(1)
    run(wanted.current)
  }
  /** The program was edited while it ran. Stop, go back to 8 p.m., and wait for Run. */
  const halt = () => {
    if (!line) return
    how.current = "run"
    wanted.current = ""
    turn.current++
    finish.current = null
    shown.current = null
    if (still.current) sky.current?.stretch(0)
    else sky.current?.clear(() => {})
    tell(0)
    setLine(0)
    setLast({ hours: kept, color, how: "saved" })
  }
  const press = () => {
    const now = read(held.current ?? text)
    held.current = null
    // closes the phone's keyboard, so the sky isn't behind it. After Enter, focus waits on Run.
    if (entered.current) form.current?.querySelector<HTMLButtonElement>(".d-run")?.focus({ preventScroll: true })
    else if (document.activeElement instanceof HTMLInputElement) document.activeElement.blur()
    entered.current = false
    setText(String(now.hours))
    setNote(now.say)
    comeBack()
    if (!now.lost) go(now.hours, color)
  }
  // The slider moves in quarter hours. From a number like 1.11 it goes to the next quarter.
  const onQuarter = Number.isInteger(hours * 4)
  const drag = (at: number) => {
    const value = onQuarter ? at : (at > hours ? Math.ceil(at * 4) : Math.floor(at * 4)) / 4
    fetchPicture.current()
    how.current = "drag"
    turn.current++
    finish.current = null
    setLine(0)
    if (status !== "ready") { sky.current?.stretch(value / 3); tell(value) }
    setNote("")
    setText(String(value))
    setKept(value)
    run(program(value, color))
  }
  const ran = last.how !== "saved"
  const changed = last.hours !== hours || last.color !== color
  /** On phones the sky is pinned over the reading. A control reached with the keyboard must not end up under it. */
  const clear = (e: React.FocusEvent) => {
    const at = e.target
    const top = canvas.current!.closest(".d-sky")!
    if (innerWidth >= 960 || !at.matches(":focus-visible")) return // a finger's page stays put
    requestAnimationFrame(() => {
      const under = top.getBoundingClientRect().bottom + 34 - at.getBoundingClientRect().top
      if (under > 0) window.scrollBy({ top: -under, behavior: "instant" })
    })
  }
  const waiting = loading && line > 0
  /** One or two short sentences. On a phone each takes its own line. */
  // Change the number and the sky pencils it in, before Python draws it.
  useEffect(() => { if (!line && how.current !== "drag") sky.current?.plan(changed || !ran ? hours / 3 : 0) }, [changed, ran, hours, line, picture])
  const reply = (status === "loading" && !waiting ? null : PYTHON_BRIEF[status])
    ?? (line ? ["Python is turning", "1,147 stars."]
    : note ? [note]
    : !ran || changed ? ["Press Run to turn", `the sky ${plural(hours)}.`]
    : picture === "missing" ? ["The sky didn’t load.", "Press Run again."]
    : picture === "coming" ? ["Python ran. The sky", "is still loading."]
    : [last.how === "drag" ? "Python ran again." : "You ran Python.", `The sky turned ${plural(hours)}.`])
  const lit = (n: number) => (line === n ? "" : undefined)
  const word = color || last.color
  const turned = Number((hours * 15).toFixed(2))

  return (
    <section className="d-night d-hero">
      <div className="d-bench">
        <div className="d-sky" data-ph-mask="">
          <div className="d-dome">
            <canvas ref={canvas} role="img" aria-label={picture === "missing" ? "The picture of the stars didn’t load." : ran ? `Star trails over the sea, looking north from Guam. ${plural(last.hours)} of stars turning around Polaris.` : "Stars over the sea at 8 p.m., looking north from Guam."} />
          </div>
          <p className="d-clock" aria-hidden="true">Guam, <span ref={time}>8:00 p.m.</span></p>
        </div>
        <div className="d-first">
          <div className="d-lead">
            {children}
            <p>Python and AI courses made on Guam.</p>
          </div>
          <form className="d-lesson" data-ph-mask="" ref={form} onFocus={comeBack} onSubmit={(e) => { e.preventDefault(); press() }}>
            <div className="d-prog" role="group" aria-label="A Python program, four lines" data-busy={line ? "" : undefined}>
              <p data-lit={lit(1)}><Py>{IMPORT}</Py></p>
              <p className="d-num" data-lit={lit(2)}><label>hours = <input
                inputMode="decimal" autoComplete="off" enterKeyHint="go" aria-label="hours, from 0 to 9" value={text} maxLength={4}
                style={{ width: `${Math.max(1, text.length) + 1.1}ch` }}
                onFocus={(e) => { start(); setKept(hours); e.target.select() }}
                onKeyDown={(e) => { held.current = null; entered.current = e.key === "Enter" }}
                onChange={(e) => { halt(); how.current = "run"; setText(e.target.value.replace(/,/g, ".").replace(/[^\d.-]/g, "")); setNote("") }}
                onBlur={() => { const now = read(text); setText(String(now.hours)); if (now.say) setNote(now.say) }} /></label><span data-k="c">{`  ${hint(hours)}`}</span></p>
              <p data-lit={lit(3)}><Py>{LOOP}</Py></p>
              <p data-lit={lit(3)}><Py>{body(color)}</Py></p>
            </div>
            <div className="d-go">
              <p aria-live="polite">{reply.map((part, i) => <span key={i}>{part} </span>)}</p>
              <RunButton busy={waiting} onPointerDown={() => { held.current = text; start() }} />
            </div>
          </form>
        </div>
        <div className="d-read" data-ph-mask="" onFocus={clear}>
          <h2>You can already read this.</h2>
          <p>Here’s what each part does.</p>
          <dl>
            <div><dt><Py>{IMPORT}</Py></dt><dd>Brings in two things we made for this page: <code>stars</code>, Guam’s night sky, and <code>draw</code>, which draws one star’s path.</dd></div>
            {/* The slider is left out of session replays: where its handle stands (--at) is the number someone typed. */}
            <div><dt>hours = <b className="d-yours">{hours}</b></dt><dd>A name for a number, so you can use it again.
              <input className="d-slide ph-no-capture ph-no-record" ref={slide} type="range" min={0} max={MOST} step={onQuarter ? 0.25 : 0.01} value={hours} aria-label="hours" aria-valuetext={`${plural(hours)}, 8 p.m. to ${clock(hours)}`}
                style={{ ["--at" as string]: hours / MOST }}
                onPointerDown={start} onFocus={start} onChange={(e) => drag(Number(e.target.value))} /></dd></div>
            <div><dt data-k="c">{hint(hours)}</dt><dd>A # starts a note for people. Python skips it.</dd></div>
            <div><dt><Py>{LOOP}</Py></dt><dd>Takes the stars one at a time, all{"\u00a0"}1,147, and does the next line for each.</dd></div>
            <div className="d-turn"><dt><Py>{body(color).trim()}</Py></dt><dd>The sky turns 15 degrees an hour, so {plural(hours)} is {turned}{"\u00a0"}degrees.</dd></div>
          </dl>
          <fieldset className="d-paint" onPointerDown={start}>
            <legend>Now add a color</legend>
            <RunButton busy={waiting} onPointerDown={start} onClick={() => { setNote(""); go(hours, color) }} />
            <p>Give <code>draw</code> one more word, in quotes. {word && !line && (changed || !ran) ? "Now press Run." : PAINTED[color]}</p>
            <p className="d-line"><Py>{body(color).trim()}</Py></p>
            <div>
              {COLORS.map((c) => (
                <label key={c}><input type="radio" name="color" value={c} checked={color === c} onFocus={start} onChange={() => { halt(); setColor(c); setNote("") }} /><span data-k={c ? "s" : undefined}>{c ? `"${c}"` : "none"}</span></label>
              ))}
            </div>
          </fieldset>
          <p className="d-where">{day ? `This is Guam’s northern sky on the night of ${day}, the day we plan to open Python Fundamentals.` : "These are the real stars of Guam’s northern sky, turning around Polaris."}</p>
        </div>
      </div>
    </section>
  )
}

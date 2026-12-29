"use client"

import { useEffect, useRef, useState } from "react"
import type { APPS } from "@/lib/facts"

/** The same moment on YouTube itself, for when the player here won't start. */
export const recording = (app: (typeof APPS)[number]) => `https://www.youtube.com/watch?v=${app.video}&t=${app.start}s`

const PLAYER = "https://www.youtube-nocookie.com"

/**
 * A class recording, starting where it matters. It loads only when asked for, over the still picture that is already there.
 * The still stays until the player says time is moving, so nobody looks at a black box. The player is already on top,
 * unseen, so if the browser won't start it by itself, a tap on the picture does.
 */
export function Demo({ video, start, title }: { video: string; start: number; title: string }) {
  const frame = useRef<HTMLIFrameElement>(null)
  const [shown, setShown] = useState(false)
  const [stuck, setStuck] = useState(false)
  // Focus stays on the button that was pressed until there is a player to see, and moves only if it is still there.
  const from = useRef<Element | null>(null)
  useEffect(() => { from.current = document.activeElement }, [])
  useEffect(() => { if (shown && document.activeElement === from.current) frame.current?.focus({ preventScroll: true }) }, [shown])
  useEffect(() => {
    if (shown) return
    const show = () => setShown(true)
    let heard = false
    const ask = setInterval(() => { if (!heard) frame.current?.contentWindow?.postMessage('{"event":"listening","id":1,"channel":"widget"}', PLAYER) }, 250)
    const late = setTimeout(() => setStuck(true), 8000)
    const hear = (e: MessageEvent) => {
      if (e.source !== frame.current?.contentWindow || e.origin !== PLAYER || typeof e.data !== "string") return
      let said: { event?: string; info?: { currentTime?: number } | number | null }
      try { said = JSON.parse(e.data) } catch { return }
      if (said.event === "onError") return show()
      heard = true
      const info = typeof said.info === "object" ? said.info : null
      if ((info?.currentTime ?? 0) > start + 0.1) show()
    }
    addEventListener("message", hear)
    return () => { removeEventListener("message", hear); clearInterval(ask); clearTimeout(late) }
  }, [shown, start])
  return (
    <>
      <div className="d-demo" data-wait={shown ? undefined : ""}>
        <iframe
          ref={frame}
          src={`${PLAYER}/embed/${video}?autoplay=1&start=${start}&enablejsapi=1`}
          title={title}
          tabIndex={shown || stuck ? undefined : -1}
          allow="autoplay; encrypted-media; picture-in-picture"
          allowFullScreen
        />
      </div>
      {shown ? null : <p className="d-loading" role="status">{stuck ? "Tap the picture to start it, or watch it on YouTube." : "Starting the video…"}</p>}
    </>
  )
}

export const Play = () => <svg className="play" viewBox="0 0 12 14" width="11" height="13" aria-hidden="true"><path d="M1 1v12l10-6z" fill="currentColor" /></svg>

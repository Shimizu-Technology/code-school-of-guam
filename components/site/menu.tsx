"use client"

import { useEffect, useRef } from "react"

/**
 * The phone menu. Closes on Escape, a tap outside, choosing a link, or when focus moves on.
 * While it is open a clear sheet lies over the page, so the tap that closes it doesn't also press what is underneath.
 */
export function Menu({ children, onOpen }: { children: React.ReactNode; onOpen?: () => void }) {
  const box = useRef<HTMLDetailsElement>(null)
  useEffect(() => {
    const away = (e: Event) => { if (box.current?.open && !box.current.contains(e.target as Node)) box.current.open = false }
    const escape = (e: KeyboardEvent) => {
      if (e.key !== "Escape" || !box.current?.open) return
      box.current.open = false
      box.current.querySelector("summary")?.focus()
    }
    // The desktop header hides the details element. Clear its open state
    // too, so chat can return and the menu stays closed on rotation back.
    const resize = () => {
      if (box.current?.open && !box.current.getClientRects().length) box.current.open = false
    }
    window.addEventListener("resize", resize)
    // choosing a link, by tap or by Enter
    const chose = (e: Event) => { if (box.current?.contains(e.target as Node) && (e.target as Element).closest("a")) box.current.open = false }
    document.addEventListener("click", chose)
    document.addEventListener("pointerdown", away)
    document.addEventListener("focusin", away)
    document.addEventListener("keydown", escape)
    return () => {
      window.removeEventListener("resize", resize)
      document.removeEventListener("click", chose)
      document.removeEventListener("pointerdown", away)
      document.removeEventListener("focusin", away)
      document.removeEventListener("keydown", escape)
    }
  }, [])
  const close = () => { box.current!.open = false }
  return (
    <details className="top-menu" ref={box} onToggle={(e) => { if (e.currentTarget.open) onOpen?.() }}>
      <summary>Menu</summary>
      <div>
        {/* pointercancel: the finger began to scroll the page instead */}
        <button type="button" className="top-away" tabIndex={-1} aria-hidden="true" onClick={close} onPointerCancel={close} />
        {children}
      </div>
    </details>
  )
}

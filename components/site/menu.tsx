"use client"

import { useEffect, useRef } from "react"

/** The phone menu. Closes on Escape, a tap outside, choosing a link, or when focus moves on. */
export function Menu({ children, onOpen }: { children: React.ReactNode; onOpen?: () => void }) {
  const box = useRef<HTMLDetailsElement>(null)
  useEffect(() => {
    const away = (e: Event) => { if (box.current?.open && !box.current.contains(e.target as Node)) box.current.open = false }
    const escape = (e: KeyboardEvent) => {
      if (e.key !== "Escape" || !box.current?.open) return
      box.current.open = false
      box.current.querySelector("summary")?.focus()
    }
    // choosing a link, by tap or by Enter
    const chose = (e: Event) => { if (box.current?.contains(e.target as Node) && (e.target as Element).closest("a")) box.current.open = false }
    document.addEventListener("click", chose)
    document.addEventListener("pointerdown", away)
    document.addEventListener("focusin", away)
    document.addEventListener("keydown", escape)
    return () => {
      document.removeEventListener("click", chose)
      document.removeEventListener("pointerdown", away)
      document.removeEventListener("focusin", away)
      document.removeEventListener("keydown", escape)
    }
  }, [])
  return (
    <details className="top-menu" ref={box} onToggle={(e) => { if (e.currentTarget.open) onOpen?.() }}>
      <summary>Menu</summary>
      <div>{children}</div>
    </details>
  )
}

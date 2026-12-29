"use client"

import Image from "next/image"
import Link from "next/link"
import { ArrowRight } from "lucide-react"
import { type CSSProperties, useEffect, useRef, useState } from "react"
import { useMotionOK } from "./use-motion-ok"

// Keep the short-screen fallback, but never switch layouts when mobile bars
// cross 640px. A rotation changes layout width; pinch zoom does not.
export function useStableScreen() {
  const [screen, setScreen] = useState<{ height: number; tall: boolean } | null>(null)
  useEffect(() => {
    const media = window.matchMedia("(min-height: 640px)")
    const fine = window.matchMedia("(hover: hover) and (pointer: fine)").matches
    const touch = !fine && (navigator.maxTouchPoints > 0 || window.matchMedia("(pointer: coarse)").matches)
    let width = 0
    let height = 0
    let rotatingWithKeyboard = false
    let timer = 0
    let rotationTimer = 0
    const settle = () => {
      if (!rotatingWithKeyboard) return
      window.clearTimeout(timer)
      timer = window.setTimeout(() => { rotatingWithKeyboard = false }, 350)
    }
    const readScreen = (afterRotation = false) => {
      const root = document.documentElement
      if (touch) {
        if (!root.clientWidth || root.clientHeight < 200 || document.hidden || (window.visualViewport?.scale ?? 1) > 1.01) return
        if (width === root.clientWidth) {
          if (!rotatingWithKeyboard && !afterRotation) return
          if (root.clientHeight > height) settle()
        } else {
          window.clearTimeout(timer)
          window.clearTimeout(rotationTimer)
          // Some devices report the new width before the height settles.
          if (width) rotationTimer = window.setTimeout(() => readScreen(true), 250)
          const field = document.activeElement
          rotatingWithKeyboard = !!(field?.matches("input, textarea") || (field instanceof HTMLElement && field.isContentEditable))
        }
        width = root.clientWidth
        height = root.clientHeight
      }
      setScreen(touch ? { height, tall: height >= 640 } : { height: window.innerHeight, tall: media.matches })
    }
    const measure = () => readScreen()
    measure()
    media.addEventListener("change", measure)
    window.addEventListener("resize", measure)
    window.addEventListener("pageshow", measure)
    window.visualViewport?.addEventListener("resize", measure)
    document.addEventListener("visibilitychange", measure)
    document.addEventListener("focusout", settle)
    return () => {
      window.clearTimeout(timer)
      window.clearTimeout(rotationTimer)
      media.removeEventListener("change", measure)
      window.removeEventListener("resize", measure)
      window.removeEventListener("pageshow", measure)
      window.visualViewport?.removeEventListener("resize", measure)
      document.removeEventListener("visibilitychange", measure)
      document.removeEventListener("focusout", settle)
    }
  }, [])
  return screen
}

/** CSS reserves the teaching photo's scroll space before hydration. */
export function OpeningPhoto() {
  const motionAllowed = useMotionOK()
  const screen = useStableScreen()
  const tallEnough = screen?.tall ?? null
  const motionOK = motionAllowed && tallEnough
  const sectionRef = useRef<HTMLElement>(null)
  const stickyRef = useRef<HTMLDivElement>(null)

  useEffect(() => {
    const section = sectionRef.current
    const sticky = stickyRef.current
    if (!section || !sticky) return
    if (!motionOK) {
      section.style.removeProperty("--p")
      return
    }
    let shown = -1
    let target = 0
    let raf = 0
    let stickyTop = parseFloat(getComputedStyle(sticky).top) || 0
    const measure = () => {
      const rect = section.getBoundingClientRect()
      const distance = rect.height - sticky.offsetHeight
      return distance > 0 ? Math.min(1, Math.max(0, (stickyTop - rect.top) / distance)) : 1
    }
    const step = () => {
      raf = 0
      shown = shown < 0 ? target : shown + (target - shown) * 0.2
      if (Math.abs(target - shown) < 0.001) shown = target
      section.style.setProperty("--p", shown.toFixed(4))
      if (shown !== target) raf = requestAnimationFrame(step)
    }
    const onScroll = () => {
      target = measure()
      if (!raf) raf = requestAnimationFrame(step)
    }
    const onResize = () => {
      stickyTop = parseFloat(getComputedStyle(sticky).top) || 0
      onScroll()
    }
    onScroll()
    window.addEventListener("scroll", onScroll, { passive: true })
    window.addEventListener("resize", onResize)
    return () => {
      window.removeEventListener("scroll", onScroll)
      window.removeEventListener("resize", onResize)
      cancelAnimationFrame(raf)
    }
  }, [motionOK])

  return (
    <section
      ref={sectionRef}
      id="teaching"
      className="home-expand"
      style={screen ? { "--screen-height": `${screen.height}px` } as CSSProperties : undefined}
      data-motion={motionOK ? "" : undefined}
      data-still={tallEnough === false ? "" : undefined}
      aria-labelledby="home-teaching-title"
    >
      <div ref={stickyRef} className="home-expand-sticky">
        <div className="home-expand-figure">
          <div className="home-expand-media">
            <Image
              src="/images/home/cohort1-hybrid-class.webp"
              alt="Cohort 1 students working on laptops around a table, smiling, while a classmate joins on a TV over Zoom"
              fill
              sizes="100vw"
              quality={70}
              className="home-expand-img"
            />
          </div>
          <div className="home-expand-copy">
            <div className="container mx-auto px-4 sm:px-8">
              <p className="csg-label text-[#ffe0dc]">Practice with guidance</p>
              <h2 id="home-teaching-title">Bring your questions. Build your understanding.</h2>
              <p className="home-expand-lead">The school grew from Leon&apos;s experience learning with an instructor. Our guided offers make room for questions, feedback, and practice.</p>
              <p className="home-expand-caption">Photo: Cohort 1&apos;s first in-person class, with a classmate joining on the TV over Zoom.</p>
              <Link href="/about" className="home-expand-link csg-press">Meet the school <ArrowRight className="h-4 w-4" aria-hidden="true" /></Link>
            </div>
          </div>
        </div>
      </div>
    </section>
  )
}

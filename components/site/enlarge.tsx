"use client"

import { useRef } from "react"

/** The whole screen of an app, at its own size, over the page. On a phone it's wider than the window, so it scrolls and pinches. `middle` opens it there, for a screen whose words are centered. */
export function Enlarge({ src, w, h, alt, name, middle = false }: { src: string; w: number; h: number; alt: string; name: string; middle?: boolean }) {
  const sheet = useRef<HTMLDialogElement>(null)
  const pane = useRef<HTMLDivElement>(null)
  const open = () => {
    sheet.current!.showModal()
    // The picture's width is set below, so there is something to scroll before it has loaded.
    const box = pane.current!
    box.scrollTo({ left: middle ? (box.scrollWidth - box.clientWidth) / 2 : 0, top: 0, behavior: "instant" })
  }
  return (
    <>
      <button type="button" className="i-more" onClick={open}><span>Enlarge<span className="vh"> {name}’s screen</span></span></button>
      <dialog ref={sheet} className="i-sheet" aria-label={`${name}’s screen`}>
        <form method="dialog"><button type="submit">Close</button></form>
        {/* eslint-disable-next-line @next/next/no-img-element, jsx-a11y/no-noninteractive-tabindex -- its own size, only once it is opened; and arrow keys can scroll it */}
        <div ref={pane} tabIndex={0} role="group" aria-label="Scroll to see all of it"><img src={src} alt={alt} width={w} height={h} style={{ width: w }} loading="lazy" /></div>
      </dialog>
    </>
  )
}

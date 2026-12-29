"use client"

import { useRef } from "react"

/** The whole screen of an app, at its own size, over the page. On a phone it's wider than the window, so it scrolls and pinches. */
export function Enlarge({ src, w, h, alt, name }: { src: string; w: number; h: number; alt: string; name: string }) {
  const sheet = useRef<HTMLDialogElement>(null)
  return (
    <>
      <button type="button" className="i-more" onClick={() => sheet.current!.showModal()}><span>Enlarge<span className="vh"> {name}’s screen</span></span></button>
      <dialog ref={sheet} className="i-sheet" aria-label={`${name}’s screen`}>
        <form method="dialog"><button type="submit">Close</button></form>
        {/* eslint-disable-next-line @next/next/no-img-element, jsx-a11y/no-noninteractive-tabindex -- its own size, only once it is opened; and arrow keys can scroll it */}
        <div tabIndex={0} role="group" aria-label="Scroll to see all of it"><img src={src} alt={alt} width={w} height={h} loading="lazy" /></div>
      </dialog>
    </>
  )
}

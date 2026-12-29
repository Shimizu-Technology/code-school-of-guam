"use client"

import { useRef, useState } from "react"
import { VENDORS, WRONG } from "@/lib/sample-quotes"

/** The part of the job that stays yours: open the original and look at the number. */
export function QuotesTry() {
  const [open, setOpen] = useState<number | null>(null)
  const [caught, setCaught] = useState(false)
  const answer = useRef<HTMLDivElement>(null)
  const look = (i: number) => {
    setOpen(i)
    if (i === WRONG) setCaught(true)
    // On a phone the answer stands above the prices, on the same screen. This only helps someone who had scrolled past it.
    if (innerWidth < 960 && answer.current!.getBoundingClientRect().top < 64) answer.current!.scrollIntoView({ block: "start", behavior: "instant" })
  }
  const quote = open === null ? null : VENDORS[open]
  const say = open === null ? "Tap a price to open that vendor’s quote."
    : open === WRONG ? "You caught it. The AI swapped two digits. Vendor B looked cheapest, and it’s the most expensive."
    : caught ? "This one matches."
    : "This one matches. Keep checking."
  return (
    <div className="t-quotes" data-sample="">
      <h2>An AI read three vendor quotes. One price is wrong. Find it.</h2>
      <table>
        <thead><tr><th scope="col">Sample quotes</th><th scope="col">Price</th><th scope="col">Delivery</th></tr></thead>
        <tbody>
          {VENDORS.map(({ name, read, quote: real, days }, i) => {
            const fixed = caught && i === WRONG
            return (
              <tr key={name} data-open={open === i || undefined}>
                <th scope="row">{name}</th>
                <td><button type="button" aria-pressed={open === i} aria-label={`${fixed ? `The AI read ${read}. The quote says ${real}` : read}. Open ${name}’s quote`} onClick={() => look(i)}>{fixed ? <><s>{read}</s> <ins>{real}</ins></> : read}</button></td>
                <td>{days}</td>
              </tr>
            )
          })}
        </tbody>
      </table>
      <div className="t-quote" ref={answer} data-bad={open === WRONG || undefined}>
        <p className="t-label">{quote ? `${quote.name}’s quote says` : "The original quote"}</p>
        <p key={open} className="t-big" data-new={quote ? "" : undefined}>{quote ? quote.quote : "$\u2009?"}</p>
        <p className="t-say" role="status"><span className="vh">{quote ? `The AI read ${quote.read}. ${quote.name}’s quote says ${quote.quote}. ` : ""}</span>{say}</p>
      </div>
    </div>
  )
}

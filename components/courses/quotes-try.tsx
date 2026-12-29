"use client"

import { useState } from "react"

/** Three made-up quotes and what an AI read off them. Two digits of B's price are swapped. */
const VENDORS = [
  { name: "Vendor A", read: "$1,240", quote: "$1,240", days: "5 days" },
  { name: "Vendor B", read: "$1,180", quote: "$1,810", days: "2 weeks" },
  { name: "Vendor C", read: "$1,395", quote: "$1,395", days: "3 days" },
] as const
const WRONG = 1

/** The part of the job that stays yours: open the original and look at the number. */
export function QuotesTry() {
  const [open, setOpen] = useState<number | null>(null)
  const [caught, setCaught] = useState(false)
  const look = (i: number) => { setOpen(i); if (i === WRONG) setCaught(true) }
  const quote = open === null ? null : VENDORS[open]
  const say = open === null ? "Tap a price to open that vendor’s quote."
    : open === WRONG ? "You caught it. The AI swapped two digits. Vendor B looked cheapest, and it’s the most expensive."
    : caught ? "This one matches."
    : "This one matches. Keep checking."
  return (
    <div className="t-quotes" data-sample="">
      <div className="t-table">
        <h2>An AI read three vendor quotes. One price is wrong. Find it.</h2>
        <table>
          <thead><tr><th scope="col">Sample quotes</th><th scope="col">Price</th><th scope="col">Delivery</th></tr></thead>
          <tbody>
            {VENDORS.map(({ name, read, quote: real, days }, i) => (
              <tr key={name} data-open={open === i || undefined}>
                <th scope="row">{name}</th>
                <td><button type="button" aria-pressed={open === i} aria-label={`${read}. Open ${name}’s quote`} onClick={() => look(i)}>{caught && i === WRONG ? <><s>{read}</s> <ins>{real}</ins></> : read}</button></td>
                <td>{days}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      <div className="t-quote" data-bad={open === WRONG || undefined}>
        <p className="t-label">{quote ? `${quote.name}’s quote says` : "The original quote"}</p>
        <p key={open} className="t-big" data-new={quote ? "" : undefined}>{quote ? quote.quote : "$\u2009?"}</p>
        <p className="t-say" role="status">{say}</p>
      </div>
    </div>
  )
}

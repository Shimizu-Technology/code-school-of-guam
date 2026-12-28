"use client"

import { useState } from "react"

const BITS = [
  { say: "Hello everyone! Our staff potluck is now on " },
  { say: "Friday", same: true },
  { say: " " },
  { say: "at 5", same: true },
  { say: ". Please bring a dish that " },
  { say: "serves 12", same: false },
  { say: " and park " },
  { say: "behind the gym", same: true },
  { say: ". Can’t wait to see you there!" },
] as const

/** The habit AI for Everyone teaches: read it against the original. */
export function FindIt() {
  const [picked, setPicked] = useState<number[]>([])
  const last = picked.at(-1)
  const bit = last === undefined ? null : BITS[last]
  const found = picked.some((i) => { const b = BITS[i]; return "same" in b && !b.same })
  return (
    <div className="a-find">
      <figure>
        <figcaption>You wrote</figcaption>
        <p>Potluck moved to Friday at 5. Bring a dish for 10. Park behind the gym.</p>
      </figure>
      <figure className="a-ai">
        <figcaption>The AI’s version</figcaption>
        <p>
          {BITS.map((b, i) => "same" in b
            ? <button key={i} type="button" data-pick={picked.includes(i) ? (b.same ? "same" : "wrong") : undefined} onClick={() => setPicked((p) => [...p.filter((x) => x !== i), i])}>{b.say}</button>
            : <span key={i}>{b.say}</span>)}
        </p>
      </figure>
      <p className="a-verdict" aria-live="polite" data-found={found}>
        {found ? "You found it. Ten became twelve. It reads better, and it’s wrong." : bit ? `“${bit.say}” matches what you wrote. Keep looking.` : "One detail changed. Tap it."}
      </p>
    </div>
  )
}

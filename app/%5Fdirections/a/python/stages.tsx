"use client"

import { useState } from "react"
import { STAGES } from "../../_shared/stages"

/** Four stages of the course. Open one to read its program and what it prints. */
export function Stages() {
  const [open, setOpen] = useState(0)
  return (
    <ol className="a-stages">
      {STAGES.map((s, i) => (
        <li key={s.title} data-open={open === i}>
          <h3><button type="button" aria-expanded={open === i} aria-controls={`a-stage-${i}`} onClick={() => setOpen(i)}>{s.title}</button></h3>
          <p>{s.text}</p>
          <div id={`a-stage-${i}`} className="a-sample" hidden={open !== i}>
            <pre aria-label={`Sample program: ${s.title}`}>{s.code}</pre>
            <pre className="a-prints" aria-label="What it prints">{s.out}</pre>
          </div>
        </li>
      ))}
    </ol>
  )
}

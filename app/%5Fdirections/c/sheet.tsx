const DAYS = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"]
const MONTHS = ["January", "February", "March", "April", "May", "June", "July", "August", "September", "October", "November", "December"]

/** What Python prints for a month, so the page has something to show before anyone runs it. */
export function monthText(year: number, month: number) {
  const first = new Date(year, month - 1, 1).getDay()
  const last = new Date(year, month, 0).getDate()
  const cells = [...Array(first).fill("  "), ...Array.from({ length: last }, (_, i) => String(i + 1).padStart(2))]
  const rows = []
  for (let i = 0; i < cells.length; i += 7) rows.push(cells.slice(i, i + 7).join(" "))
  return [`${MONTHS[month - 1]} ${year}`.padStart(17), "Su Mo Tu We Th Fr Sa", ...rows].join("\n")
}

/** Python's printed month → title and day numbers, by column. */
export function readMonth(text: string) {
  const [title = "", , ...rows] = text.split("\n")
  return {
    title: title.trim(),
    weeks: rows.filter((r) => r.trim()).map((r) => Array.from({ length: 7 }, (_, i) => Number(r.slice(i * 3, i * 3 + 2)) || 0)),
  }
}

export function Pen() {
  return (
    <svg className="c-pen" viewBox="0 0 120 100" preserveAspectRatio="none" aria-hidden="true">
      <path pathLength={1} d="M70 9C38 3 9 22 8 51c-1 27 24 42 53 41 31-1 52-19 51-45C111 23 86 8 52 14" />
    </svg>
  )
}

export interface Note { day: number; say: string }

/** One page of the wall calendar. `foot` is written across the last row when the month leaves it empty. */
export function Sheet({ text, notes = [], foot, small = false }: { text: string; notes?: readonly Note[]; foot?: string; small?: boolean }) {
  const { title, weeks } = readMonth(text)
  const [month, year] = title.split(" ")
  const written = !!foot && weeks.length < 6
  const days = [...weeks, ...Array.from({ length: 6 - weeks.length - (written ? 1 : 0) }, () => Array(7).fill(0) as number[])]
  return (
    <div className="c-sheet" data-small={small}>
      <p className="c-month"><b>{month}</b><span>{year}</span></p>
      <div className="c-grid" role="img" aria-label={`${title}.${notes.map((n) => ` ${month} ${n.day}: ${n.say}.`).join("")}${foot ? ` ${foot}` : ""}`}>
        {DAYS.map((d) => <span key={d} className="c-dow">{small ? d[0] : d}</span>)}
        {days.flat().map((d, i) => {
          const note = notes.find((n) => d && n.day === d)
          return <span key={i} className="c-day" data-note={!!note}>{d || ""}{note ? <><Pen /><em>{small ? "" : note.say}</em></> : null}</span>
        })}
        {written ? <em className="c-foot">{foot}</em> : null}
      </div>
    </div>
  )
}

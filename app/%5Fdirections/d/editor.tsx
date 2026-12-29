/** One editor look for the whole page: a file name, line numbers, the code. */
export function Editor({ file, children, label, run, bar }: { file: string; children: React.ReactNode; label: string; run?: React.ReactNode; bar?: React.ReactNode }) {
  return (
    <div className="d-ed">
      <div className="d-tab"><p>{file}</p>{run}</div>
      <div className="d-lines" role="group" aria-label={label}>{children}</div>
      {bar}
    </div>
  )
}

/** A numbered line. `on` marks a line the visitor is asked to change. */
export function Line({ n, on, children }: { n: number; on?: boolean; children?: React.ReactNode }) {
  return <p data-on={on || undefined}><span className="d-n" aria-hidden="true">{n}</span><code>{children}</code></p>
}

const TOKEN = /(#.*$)|(f?"[^"]*")|\b(from|import|for|in|if|else|def|return)\b|\b(\d+)\b/g

/** Just enough Python coloring for the short programs on these pages. */
export function Py({ children }: { children: string }) {
  const out: React.ReactNode[] = []
  let at = 0
  for (const m of children.matchAll(TOKEN)) {
    out.push(children.slice(at, m.index))
    const kind = m[1] ? "c" : m[2] ? "s" : m[3] ? "k" : "v"
    out.push(<span key={m.index} data-k={kind}>{m[0]}</span>)
    at = m.index + m[0].length
  }
  out.push(children.slice(at))
  return <>{out}</>
}

/** Submits the form it is in. With `onClick` it stands on its own. */
export function RunButton({ busy, onPointerDown, onClick }: { busy: boolean; onPointerDown?: () => void; onClick?: () => void }) {
  return (
    <button type={onClick ? "button" : "submit"} className="d-run" onPointerDown={onPointerDown} onClick={onClick}>
      <svg viewBox="0 0 12 14" width="11" height="13" aria-hidden="true"><path d="M1 1v12l10-6z" fill="currentColor" /></svg>
      {busy ? "Starting" : "Run"}
    </button>
  )
}

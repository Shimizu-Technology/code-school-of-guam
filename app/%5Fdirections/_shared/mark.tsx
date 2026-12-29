/**
 * Proposed small mark: the gear C from today's logo, with its tiny lettering
 * replaced by a typing cursor. Two shapes, so it holds at 16px.
 */
export function Mark({ size = 36, gear = "currentColor", cursor = "currentColor" }: { size?: number; gear?: string; cursor?: string }) {
  return (
    <svg className="mark" width={size} height={size} viewBox="0 0 100 100" aria-hidden="true">
      <path d="M71.2 28.8A30 30 0 1 0 71.2 71.2" fill="none" stroke={gear} strokeWidth="19" />
      <g fill={gear}>
        {[90, 135, 180, 225, 270].map((a) => <path key={a} d="M82 40.5h15v19H82z" transform={`rotate(${a} 50 50)`} />)}
      </g>
      <path d="M59 39h12v22H59z" fill={cursor} className="mark-cursor" />
    </svg>
  )
}

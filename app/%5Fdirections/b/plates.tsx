/** The drawings: a party plate and a to-go box, seen from above. */
export function PlateDefs() {
  return (
    <svg width="0" height="0" aria-hidden="true" style={{ position: "absolute" }}>
      <defs>
        <radialGradient id="b-disc" cx="45%" cy="40%" r="60%"><stop offset="0.6" stopColor="#fffefa" /><stop offset="1" stopColor="#ece8dc" /></radialGradient>
        <linearGradient id="b-bone" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stopColor="#b9622a" /><stop offset="1" stopColor="#7d3714" /></linearGradient>
        <symbol id="b-plate" viewBox="0 0 100 100">
          <circle cx="51.5" cy="53.5" r="46" fill="#0b3a2b" opacity=".38" />
          <circle cx="50" cy="50" r="46" fill="url(#b-disc)" />
          <circle cx="50" cy="50" r="35.5" fill="none" stroke="#d9d3c2" strokeWidth="1.6" />
          {/* red rice */}
          <path d="M22 47c-3-12 6-24 19-25 11-1 17 5 16 14-1 10-8 13-17 15-8 2-16 3-18-4z" fill="#e4642a" />
          <path d="M26 43c0-9 7-16 16-16 7 0 11 3 11 9-1 7-7 9-14 10-7 2-12 2-13-3z" fill="#f07c3c" />
          <g stroke="#ffb27d" strokeWidth="1.7" strokeLinecap="round">
            <path d="M31 40l3-2M38 33l3 1M45 31l2 2M36 43l3-1M46 38l-3 2M32 34l2-2M41 45l2-1M50 35l-1 2" />
          </g>
          <g stroke="#b9431a" strokeWidth="1.6" strokeLinecap="round"><path d="M34 37l2 2M43 36l2-1M40 40l2 1M29 45l2 0M48 42l2-2" /></g>
          {/* barbecue chicken */}
          <g transform="rotate(-24 60 62)">
            <rect x="75" y="59.5" width="16" height="5.4" rx="2.7" fill="#f3e6cd" />
            <circle cx="90.5" cy="59.6" r="3.4" fill="#f3e6cd" /><circle cx="90.5" cy="64.8" r="3.4" fill="#f3e6cd" />
            <path d="M34 62c0-10 9-16 20-15 11 1 17 8 25 11 3 2 3 7 0 8-8 3-14 10-25 11-11 1-20-5-20-15z" fill="url(#b-bone)" />
            <path d="M42 53c5-4 14-4 20 0" stroke="#e39a5b" strokeWidth="2.6" fill="none" strokeLinecap="round" />
            <path d="M42 57l9 15M50 53l10 18M60 54l8 13" stroke="#4c1f0a" strokeWidth="2.6" strokeLinecap="round" />
          </g>
          {/* cucumber */}
          {[[69, 31], [77, 40], [66, 42]].map(([x, y]) => (
            <g key={x}><circle cx={x} cy={y} r="7.2" fill="#2c7a3c" /><circle cx={x} cy={y} r="5.8" fill="#d6ecb4" /><circle cx={x} cy={y} r="2.6" fill="#b5d98a" /></g>
          ))}
        </symbol>
        <symbol id="b-box" viewBox="0 0 100 100">
          <rect x="10" y="13" width="84" height="82" rx="12" fill="#0b3a2b" opacity=".38" />
          <rect x="7" y="8" width="86" height="84" rx="12" fill="#fffefa" />
          <rect x="7" y="8" width="86" height="84" rx="12" fill="none" stroke="#dcd6c6" strokeWidth="1.6" />
          <path d="M21 26a8 8 0 0 1 8-8h42a8 8 0 0 1 8 8v44a8 8 0 0 1-8 8H29a8 8 0 0 1-8-8z" fill="#f4f0e4" stroke="#d9d3c2" strokeWidth="1.6" />
          <path d="M31 30h38M31 37h38M31 44h38" stroke="#e4decf" strokeWidth="2.4" strokeLinecap="round" />
          <rect x="38" y="84" width="24" height="9" rx="3" fill="#ece6d7" stroke="#d9d3c2" strokeWidth="1.4" />
        </symbol>
      </defs>
    </svg>
  )
}

const PER_TABLE = 60

export function Tables({ people, toGo }: { people: number; toGo: number }) {
  const total = people + toGo
  return (
    <div className="b-tables" role="img" aria-label={`${people} plates and ${toGo} to-go boxes on ${total > PER_TABLE ? "two tables" : "one table"}`}>
      {[0, 1].map((table) => {
        const count = Math.max(0, Math.min(PER_TABLE, total - table * PER_TABLE))
        return (
          <div key={table} className="b-table" data-up={count > 0}>
            <div className="b-cloth">
              {Array.from({ length: count }, (_, i) => {
                const n = table * PER_TABLE + i
                const box = n >= people
                return (
                  <svg key={`${box ? "b" : "p"}${n}`} viewBox="0 0 100 100" style={{ ["--n" as string]: i % 60, ["--turn" as string]: box ? "0deg" : `${[0, 52, -38, 160, 104, -74, 20][(n * 3) % 7]}deg` }}>
                    <use href={box ? "#b-box" : "#b-plate"} />
                  </svg>
                )
              })}
            </div>
            {count === 0 ? <p>Pass {PER_TABLE} plates and this table gets set.</p> : null}
          </div>
        )
      })}
    </div>
  )
}

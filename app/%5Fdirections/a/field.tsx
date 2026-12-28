/** The part of a program someone can change, sized to what's in it. */
export function Field({ label, value, onChange, max, text = false }: { label: string; value: string; onChange: (v: string) => void; max: number; text?: boolean }) {
  return (
    <input
      className="a-field"
      aria-label={label}
      value={value}
      maxLength={max}
      inputMode={text ? "text" : "numeric"}
      autoComplete="off"
      autoCapitalize="off"
      spellCheck={false}
      style={{ width: `calc(${Math.max(value.length, text ? 8 : 2)}ch + 1.1em)` }}
      onFocus={(e) => e.target.select()}
      onChange={(e) => onChange(text ? e.target.value.replace(/["\\]/g, "") : e.target.value.replace(/\D/g, "").replace(/^0+(?=\d)/, ""))}
    />
  )
}

export function median(numbers: number[]) {
  if (!numbers.length) return null
  const sorted = numbers.slice().sort((a, b) => a - b)
  const mid = Math.floor(sorted.length / 2)
  return (sorted[mid] + sorted[(sorted.length - 1) - mid]) / 2
}

type Timing = { status: number, ms: number, firstMs?: number, answer: string }

export function medianFirstMs(rows: Timing[]) {
  return median(rows.flatMap(row => {
    if (row.firstMs !== undefined) return [row.firstMs]
    // The legacy JSON endpoint delivered the entire answer at once.
    return row.status === 200 && row.answer.trim() ? [row.ms] : []
  }))
}

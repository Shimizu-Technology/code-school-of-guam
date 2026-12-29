/** A short version of the course's expense report. Only Python the course teaches: no sum(), no append(). */
export const REPORT_FILE = "expense_report.py"
export const REPORT_LINES = [
  "costs = {",
  "    \"Food\": 61,",
  "    \"Transport\": 48,",
  "    \"Supplies\": 9,",
  "}",
  "budget = 120",
  "total = 0",
  "",
  "for item in costs:",
  "    cost = costs[item]",
  "    print(f\"{item}: ${cost}\")",
  "    total = total + cost",
  "",
  "print(f\"Total: ${total}\")",
  "if total <= budget:",
  "    left = budget - total",
  "    print(f\"Left: ${left}\")",
  "else:",
  "    over = total - budget",
  "    print(f\"Over by: ${over}\")",
] as const
/** What those lines print, checked by running them. */
export const REPORT_PRINTS = ["Food: $61", "Transport: $48", "Supplies: $9", "Total: $118", "Left: $2"] as const

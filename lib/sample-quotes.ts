/** Three made-up vendor quotes and what an AI read off them. Two digits of B's price are swapped. The Advanced AI page has all three. */
export const VENDORS = [
  { name: "Vendor A", read: "$1,240", quote: "$1,240", days: "5 days" },
  { name: "Vendor B", read: "$1,180", quote: "$1,810", days: "2 weeks" },
  { name: "Vendor C", read: "$1,395", quote: "$1,395", days: "3 days" },
] as const
export const WRONG = 1
/** Home's own example, with another vendor and another kind of slip, so it doesn't give the exercise away. */
export const HOME_QUOTE = { name: "Vendor D", read: "$2,850", quote: "$2,350", days: "10 days" } as const

import { COURSE_LAUNCH } from "@/lib/course-launch"

export interface Opening { weekday: string; month: string; day: number; year: number; date: Date }

/** "Saturday, February 6, 2027" → parts. The one source stays lib/course-launch.ts. */
export function parseOpening(text: string): Opening {
  const [weekday, monthDay, year] = text.split(", ")
  const [month, day] = monthDay.split(" ")
  return { weekday, month, day: Number(day), year: Number(year), date: new Date(`${month} ${day}, ${year} 00:00:00`) }
}

export const python = COURSE_LAUNCH.python
export const everyone = COURSE_LAUNCH["ai-for-everyone"]
export const advanced = COURSE_LAUNCH["advanced-ai"]

/** "13 short captioned videos plus…" → 13 */
export const PYTHON_PARTS = Number.parseInt(python.partsSummary, 10)

export const pythonOpens = parseOpening(python.openingDate)
export const everyoneOpens = parseOpening(everyone.openingDate)
export const advancedOpens = parseOpening(advanced.openingDate)

// Stills and clips are cropped from the school's own capstone recordings (the local
// originals: 2674 px wide for Cohort 1, 1920 px for Cohort 2), not from YouTube.
// No faces, and no names that aren't already on the site. The Weekly Dish starts at 47:30:
// the 57:16 link on /projects lands on the wrap-up, after the demo.
const CSG1 = { cohort: "Cohort 1", day: "May 9, 2025", video: "MNzZeL33jiw" }
const CSG2 = { cohort: "Cohort 2", day: "December 12, 2025", video: "bWuS_YuiRzI" }
export const APPS = [
  { id: "bluestar", name: "BlueStar", who: "For anyone drawn to the stars and the waves", say: "Micronesian wayfinding: the stars, swells and birds that point to land, and a place to log what you see.", ...CSG2, start: 2223, src: "/directions/apps/bluestar.webp", w: 1093, h: 975, alt: "BlueStar, a night-sky blue app titled Micronesian Wayfinding Navigator, with a large compass" },
  { id: "indecisive", name: "Indecisive", who: "For anyone who can’t pick dinner", say: "Answer a short quiz and it suggests what to eat. Couples get their own version.", ...CSG1, start: 739, src: "/directions/apps/indecisive.webp", w: 2212, h: 1300, alt: "Indecisive’s home page, with a Foods Quiz and a Couples Quiz to choose from" },
  { id: "weekly-dish", name: "The Weekly Dish", who: "For whoever cooks at home", say: "Plan the week’s breakfasts, lunches and dinners in one place.", ...CSG1, start: 2850, src: "/directions/apps/weekly-dish.webp", w: 2020, h: 912, alt: "The Weekly Dish, adding a chicken pesto pasta salad for Saturday lunch" },
  { id: "shared-shores", name: "Shared Shores GU", who: "For people who’d rather rent than buy", say: "Rent things by the day, like a kayak or a snorkel set.", ...CSG2, start: 3627, src: "/directions/apps/shared-shores.webp", w: 1886, h: 844, alt: "Shared Shores GU home page: Rent What You Need, When You Need It" },
] as const

/** Which course is for me, in the visitor's own words. */
export const CHOICES = [
  { who: "I’ve never coded.", course: python, opens: pythonOpens, get: "Build an expense report in Python that you tested yourself and can explain.", help: "One written review of your project" },
  { who: "I want to use AI safely at home.", course: everyone, opens: everyoneOpens, get: "Rewrite a message, make sense of a confusing bill, spot a scam. Then check what the AI said.", help: "One written reply to your check card" },
  { who: "I already use AI at work.", course: advanced, opens: advancedOpens, get: "Leave with one task you can hand to AI safely, and a way to check it. No coding needed.", help: "" },
] as const

export const PHONE = "(671) 483-0219"
export const PHONE_HREF = "tel:+16714830219"
export const EMAIL = "codeschoolofguam@gmail.com"

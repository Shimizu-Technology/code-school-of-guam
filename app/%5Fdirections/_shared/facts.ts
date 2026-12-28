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

// Stills are cropped from the school's own capstone recordings, the ones /projects links to.
// No faces, and no names that aren't already on the site. The Weekly Dish starts at 47:30:
// the 57:16 link on /projects lands on the wrap-up, after the demo.
export const APPS = [
  { name: "BlueStar", say: "Micronesian wayfinding: the stars, swells and birds that point to land. You log what you see.", cohort: "Cohort 2", day: "December 12, 2025", at: "37:03", video: "bWuS_YuiRzI", start: 2223, src: "/directions/bluestar.webp", w: 1086, h: 968, alt: "BlueStar, a night-sky blue app titled Micronesian Wayfinding Navigator, with a compass star" },
  { name: "Indecisive", say: "A quiz for “what do you feel like eating?”, with a version for couples.", cohort: "Cohort 1", day: "May 9, 2025", at: "12:19", video: "MNzZeL33jiw", start: 739, src: "/directions/indecisive.webp", w: 846, h: 456, alt: "Indecisive asking for a preferred cuisine, with buttons that include Japanese, Filipino, Local and Chamorro Fusion" },
  { name: "The Weekly Dish", say: "Plan the week’s breakfasts, lunches and dinners in one place.", cohort: "Cohort 1", day: "May 9, 2025", at: "47:30", video: "MNzZeL33jiw", start: 2850, src: "/directions/weekly-dish.webp", w: 900, h: 424, alt: "The Weekly Dish meal planner showing a chicken pesto pasta salad planned for Saturday lunch" },
  { name: "Shared Shores GU", say: "Rent things by the day, like a kayak or a snorkel set.", cohort: "Cohort 2", day: "December 12, 2025", at: "1:00:27", video: "bWuS_YuiRzI", start: 3627, src: "/directions/shared-shores.webp", w: 1400, h: 624, alt: "Shared Shores GU home page: Rent What You Need, When You Need It" },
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

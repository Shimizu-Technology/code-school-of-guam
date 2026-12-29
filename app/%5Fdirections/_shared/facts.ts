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
// What each line says is on screen in the demo: BlueStar's New Observation form at 45:30
// (a star, a swell, a bird and notes), and Shared Shores' surfboard and jet ski at 1:02:51.
// Every Shared Shores listing uses the same stock desk photo, so its picture here is
// the surfboard's rental form at 1:03:23: six days at $50 is $300.
const CSG1 = { cohort: "Cohort 1", day: "May 9, 2025", video: "MNzZeL33jiw" }
const CSG2 = { cohort: "Cohort 2", day: "December 12, 2025", video: "bWuS_YuiRzI" }
export const APPS = [
  { id: "bluestar", name: "BlueStar", who: "For anyone drawn to the stars and the waves", say: "Micronesian wayfinding: the stars, swells and birds that point the way, and a place to log what you see.", ...CSG2, start: 2223 },
  { id: "indecisive", name: "Indecisive", who: "For anyone who can’t pick dinner", say: "Answer a short quiz and it suggests what to eat. Couples get their own version.", ...CSG1, start: 739 },
  { id: "weekly-dish", name: "The Weekly Dish", who: "For whoever cooks at home", say: "Plan the week’s breakfasts, lunches and dinners in one place.", ...CSG1, start: 2850 },
  { id: "shared-shores", name: "Shared Shores GU", who: "For people who’d rather rent than buy", say: "Rent things by the day, like a jet ski or a surfboard.", ...CSG2, start: 3627 },
] as const

/** The one requirements sentence in lib/course-launch.ts, cut into three short lines. If its wording ever changes, it shows whole. */
function advancedNeeds(): { need: string; what: string }[] {
  const all = advanced.requirements
  const m = all.match(/^An (Apple Silicon Mac \(.+?\)), or a (Windows laptop) with (at least 8 GB) of memory that (passes our .+? check)\. (Intel Macs, .+? can't do this course)\. (16 GB) of memory is recommended\. You'll also need a (free personal) Google account \((.+?)\)\.$/)
  const lines = m
    ? [
        { need: "Computer", what: `${m[1]}, or a ${m[2]} that ${m[4]}. ${m[5]}.` },
        { need: "Memory", what: `${m[3][0].toUpperCase()}${m[3].slice(1)} on Windows. ${m[6]} recommended.` },
        { need: "Google account", what: `${m[7][0].toUpperCase()}${m[7].slice(1)} one, ${m[8]}.` },
      ]
    : [{ need: "You’ll need", what: all }]
  return lines.map(({ need, what }) => ({ need, what: what.replace(/'/g, "’").replace("2-m", "2-\u2060m") }))
}

/** Which course is for me, in the visitor's own words. Facts come from lib/course-launch.ts and the course pages. */
export const CHOICES = [
  { who: "I’ve never coded.", course: python, opens: pythonOpens, get: "Build an expense report in Python that you tested yourself and can explain.", how: `${PYTHON_PARTS} short captioned videos. You write Python in your browser.`, help: "Includes one written review of your project" },
  { who: "I want to use AI safely at home.", course: everyone, opens: everyoneOpens, get: "Rewrite a message, make sense of a confusing bill, spot a scam. Then check what the AI said.", how: "Eight short captioned parts. You can do the checks on paper.", help: "Includes one written reply to your work" },
  // the approved promise, word for word
  { who: "I already use AI at work.", course: advanced, opens: advancedOpens, get: advanced.summary, how: "No coding needed. You’ll need:", needs: advancedNeeds(), help: "" },
] as const

export const PHONE = "(671) 483-0219"
export const PHONE_HREF = "tel:+16714830219"
export const EMAIL = "codeschoolofguam@gmail.com"

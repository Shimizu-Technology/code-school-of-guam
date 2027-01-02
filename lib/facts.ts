import { COURSE_LAUNCH, type Course } from "@/lib/course-launch"

/** "Weekday, Month Day, Year" → date parts and the labels used on each page. */
function parseOpening(course: Extract<Course, { openingDate: string }>) {
  const [weekday, monthDay, year] = course.openingDate.split(", ")
  const [month, day] = monthDay.split(" ")
  const label = course.openingLabel
  return {
    month, day: Number(day), year: Number(year), date: new Date(`${monthDay}, ${year} 00:00:00`),
    label, big: `${monthDay}, ${year}`, small: `${weekday}, Guam time. Start any time after that.`,
    short: `${label} ${month.slice(0, 3)} ${day}`, hero: `${label} ${monthDay}`,
  }
}

function courseOpening(course: Course) {
  if (course.openingDate !== null) return parseOpening(course)
  return { label: "Opening", big: course.opening, short: course.opening, hero: course.opening }
}

export const python = COURSE_LAUNCH.python
export const everyone = COURSE_LAUNCH["ai-for-everyone"]
export const advanced = COURSE_LAUNCH["advanced-ai"]

/** "13 short captioned videos plus…" → 13 */
export const PYTHON_PARTS = Number.parseInt(python.partsSummary, 10)

export const pythonOpens = parseOpening(python)
export const everyoneOpens = courseOpening(everyone)
export const advancedOpens = courseOpening(advanced)
export const AI_OPENINGS = everyone.openingDate === null && advanced.openingDate === null
  ? `${everyone.opening} — ${everyone.title} and ${advanced.title}.`
  : [everyone, advanced].map(course => course.openingDate
    ? `${course.title} opens ${course.openingDate} (Guam time).`
    : `${course.title} is ${course.opening.toLowerCase()}.`).join(" ")

/** The night the stars in public/python were worked out for (scripts/make_sky.py). Never shown. If the Python opening
 * moves, Home stops calling it that night's sky until the script is run again and this date is changed with it. */
const SKY_NIGHT = "2027-02-06"
export const skyIsOpeningNight = `${pythonOpens.year}-${String(pythonOpens.date.getMonth() + 1).padStart(2, "0")}-${String(pythonOpens.day).padStart(2, "0")}` === SKY_NIGHT

// Stills and clips are cropped from the school's own capstone recordings (the local
// originals: 2674 px wide for Cohort 1, 1920 px for Cohort 2), not from YouTube.
// No faces, and no names that aren't already on the site. The Weekly Dish starts at 47:30,
// just after its builder says hello (47:12 in the captions). At 57:16, where the old link went, the next student is being introduced.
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

/** Home says only this much. Videos, format, what the price includes and the full computer list are on each course's page. */
export const COURSES = [
  { id: "python", name: python.title, line: "Never coded? Finish with an expense report you built, tested and can explain.", when: `${pythonOpens.short}\u00a0· ${python.price}`, href: python.href, see: "See what you’ll build" },
  { id: "everyone", name: everyone.title, line: "New to AI? Learn to use it on messages and bills, and to check what it says.", when: `${everyoneOpens.short}\u00a0· ${everyone.price}`, href: everyone.href, see: "See what you’ll practice" },
  // the approved promise is "one task you can hand to AI safely"
  { id: "advanced", name: advanced.title, line: "Already use AI at work? Leave with one task you can hand to it safely.", when: `${advancedOpens.short}\u00a0· Price coming`, href: advanced.href, see: "See how it works" },
] as const
/** Shortened from advanced.requirements, and the only place it is. tests/facts.test.tsx fails if the full requirement changes and this doesn't. */
export const ADVANCED_COMPUTER = "a Windows laptop or an M1 or newer Mac"
/** The link goes to "What you need" on the course page, which has all of it. */
export const ADVANCED_NEEDS = { say: `Needs ${ADVANCED_COMPUTER}.`, big: `A${ADVANCED_COMPUTER.slice(1)}`, check: "Check yours", href: `${advanced.href}#labs` }

/** Every course page says this. data/faq.ts: "Our courses are self-paced online." */
export const HOW_IT_RUNS = "Online, self-paced"

/** What the 2-minute LM Studio check looks for, read from the full requirement. The processor half is LM Studio's own (AVX2 or ARM). */
export const ADVANCED_CHECK = {
  memory: advanced.requirements.match(/at least (\d+ GB) of memory/)![1],
  mac: advanced.requirements.match(/\((M\d+ or newer), (macOS \d+ or later)\)/)!.slice(1),
}

/** What the closed March 2026 bootcamp cost. */
export const BOOTCAMP_TUITION = "$7,500"

export const PHONE = "(671) 483-0219"
export const PHONE_HREF = "tel:+16714830219"
export const EMAIL = "codeschoolofguam@gmail.com"

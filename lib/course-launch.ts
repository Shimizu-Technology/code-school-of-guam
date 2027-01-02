export const COURSE_INTEREST_HREF = "/courses#course-interest"

export const COURSE_LAUNCH_WINDOW = "February to April 2027"
export const COURSE_LAUNCH_WINDOW_SHORT = "February–April 2027"

function opening(openingDate: string, status: "opened" | "confirmed" | "planned") {
  const openingLabel = status === "opened" ? "Opened" : status === "confirmed" ? "Opens" : "Planned opening"
  const openingPrefix = status === "opened" ? "Opened" : status === "confirmed" ? "Opens" : "Planned for"
  return { openingDate, openingLabel, openingPrefix, opening: `${openingLabel} ${openingDate}` }
}

const pythonPrice = "$229"
const everyonePrice = "$69"
const pythonOpeningDate = "Saturday, February 6, 2027"

// TODO: Set this to the reviewed checkout URL when Python sign-ups open. No automatic date switch.
// It also turns "Opens" into "Opened" on About and in the Python share text. Redraw the share cards
// (scripts/make-share-cards.mjs) in the same change so the image matches.
export const PYTHON_CHECKOUT_URL: `https://${string}` | null = null

export function pythonSignup(checkoutUrl: typeof PYTHON_CHECKOUT_URL) {
  if (checkoutUrl) {
    return {
      open: true,
      status: "Sign-ups are open. Start at your own pace.",
      enrollment: "Python Fundamentals sign-ups are open. Start at your own pace.",
      label: "Sign up for Python",
      href: checkoutUrl,
    } as const
  }
  return {
    open: false,
    status: `Sign-ups open ${pythonOpeningDate.replace(/, \d{4}$/, "")}. Get an email when they do.`,
    enrollment: `Python Fundamentals sign-ups open ${pythonOpeningDate.replace(/, \d{4}$/, "")}. Get an email when they do.`,
    label: "Get Python updates",
    href: "/courses?course=python#course-interest",
  } as const
}

export const PYTHON_SIGNUP = pythonSignup(PYTHON_CHECKOUT_URL)

// Opening-week line (Feb 6–15, 2027): remove after Feb 15.
export const PYTHON_OPENING_WEEK = "Signing up a learner aged 13–17? A parent or guardian enrolls them with us directly. During opening week, Feb 6–15, this may take a few days."

export const COURSE_LAUNCH = {
  python: {
    title: "Python Fundamentals",
    displayTitle: "Python Fundamentals",
    href: "/courses/python-fundamentals",
    ...opening(pythonOpeningDate, PYTHON_SIGNUP.open ? "opened" : "confirmed"),
    signup: PYTHON_SIGNUP,
    price: pythonPrice,
    offer: `${pythonPrice} one time · One written review of the finished project`,
    audience: "For anyone 13 or older who’s new to programming",
    partsSummary: "13 short captioned videos plus a short intro from Leon",
    requirements: "A laptop or desktop with a web browser",
    pace: "About 3 weeks at 3 to 5 hours a week",
    summary:
      'Write Python in your browser, and build and test an expense report. In the closing part, "Ask an AI, then check it", ask a free AI chatbot for a change, check it, fix it, and explain it.',
    format: "Self-paced · 13 short captioned videos plus a short intro from Leon",
  },
  "ai-for-everyone": {
    title: "AI for Everyone",
    subtitle: "Everyday AI, Checked",
    displayTitle: 'AI for Everyone: "Everyday AI, Checked"',
    href: "/courses/ai-for-everyone",
    interestHref: "/courses?course=ai-for-everyone#course-interest",
    updateLabel: "Get AI for Everyone updates",
    ...opening("Saturday, February 27, 2027", "planned"),
    price: everyonePrice,
    offer: `${everyonePrice} per adult · One written reply to a finished check card`,
    audience: "For adults new to AI, including older adults",
    partsSummary: "Eight short captioned parts with Leon on camera, plus a free intro and printable cards",
    pace: "two parts a week for four weeks",
    summary:
      "Practice everyday uses — rewriting a message and checking it kept the facts, explaining a confusing bill, translating a notice and checking the translation, checking a claim, and spotting scams.",
    format: "Self-paced · Eight short captioned parts with Leon on camera",
  },
  "advanced-ai": {
    title: "Advanced AI",
    displayTitle: "Advanced AI",
    href: "/courses/advanced-ai",
    interestHref: "/courses?course=advanced-ai#course-interest",
    updateLabel: "Get Advanced AI updates",
    ...opening("Saturday, April 10, 2027", "planned"),
    offer: "Details coming",
    audience: "For working adults who already use chat AI; no coding needed",
    summary:
      "You leave with one task you can hand to AI safely: a spec, an agent run you checked, a second AI's review against your checklist, and a private version that runs offline on your laptop.",
    example:
      "For example, you write a short spec and checklist for comparing a folder of vendor quotes. The AI pulls each vendor's price, delivery window, and missing terms into one table, a second AI reviews that table against your checklist, and you verify the flagged numbers against the original quotes.",
    requirements:
      "An Apple Silicon Mac (M1 or newer, macOS 14 or later), or a Windows laptop with at least 8 GB of memory that passes our 2-minute LM Studio check. Intel Macs, tablets and Chromebooks can't do this course. 16 GB of memory is recommended. You'll also need a free personal Google account (not a work account) and a free ChatGPT or Claude account.",
    format: "Planned self-paced course",
  },
} as const

export type Course = (typeof COURSE_LAUNCH)[keyof typeof COURSE_LAUNCH]

export function courseDescription(course: Course) {
  if ("signup" in course) {
    return `${course.title} (${course.openingDate.slice(-4)}, Guam time). ${course.signup.status} ${course.offer}. ${course.summary}`
  }
  const prefix = "subtitle" in course ? `${course.displayTitle}. ` : ""
  return `${prefix}${course.summary} ${course.opening} (Guam time). ${course.offer}.`
}

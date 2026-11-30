export const COURSE_INTEREST_HREF = "/courses#course-interest"

export const COURSE_LAUNCH = {
  python: {
    title: "Python Fundamentals",
    href: "/courses/python-fundamentals",
    interestHref: "/courses?course=python#course-interest",
    updateLabel: "Get Python updates",
    opening: "Planned opening Saturday, January 16, 2027",
    offer: "$229 one time · One written project review",
    audience: "For adults new to programming",
    summary: "Write Python in your browser and build an expense report that totals purchases, groups them by category, finds the biggest expense, and checks your budget.",
    format: "Self-paced · 12 short captioned videos and browser exercises",
  },
  "ai-for-everyone": {
    title: "AI for Everyone",
    href: "/courses/ai-for-everyone",
    interestHref: "/courses?course=ai-for-everyone#course-interest",
    updateLabel: "Get AI for Everyone updates",
    opening: "Planned opening Saturday, January 23, 2027",
    offer: "$59 per adult · One written response",
    audience: "For adults new to AI, including older adults",
    summary: "Try AI on an everyday task, check a chatbot’s claim against two sources, and practice what to do when a call or text rushes you to send money.",
    format: "Self-paced · Six captioned videos with Leon",
  },
  "advanced-ai": {
    title: "Advanced AI",
    href: "/courses/advanced-ai",
    interestHref: "/courses?course=advanced-ai#course-interest",
    updateLabel: "Get Advanced AI updates",
    opening: "Planned opening Saturday, January 30, 2027",
    offer: "Details coming",
    audience: "For working adults who already use chat AI",
    summary: "Turn a task you do every week into a workflow you can check, with clear instructions and a review step before anything goes out.",
    format: "Planned self-paced course",
  },
} as const

type Course = (typeof COURSE_LAUNCH)[keyof typeof COURSE_LAUNCH]

export function courseDescription(course: Course) {
  return `${course.summary} ${course.opening} (Guam time). ${course.offer}.`
}

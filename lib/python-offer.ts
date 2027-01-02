import { PYTHON_OPENING_WEEK, PYTHON_SIGNUP } from "./course-launch"

export { COURSE_INTEREST_HREF } from "./course-launch"

export const SITE_PROMISE = "Learn practical coding and AI from Guam engineers."
// Opening-week line (Feb 6–15, 2027): remove after Feb 15.
export const PYTHON_ENROLLMENT = `${PYTHON_SIGNUP.enrollment} ${PYTHON_OPENING_WEEK}`
export const COURSE_DESCRIPTION = `${SITE_PROMISE} ${PYTHON_SIGNUP.enrollment} Explore all three self-paced courses.`
export const CSG_LEARN_URL = "https://learn.codeschoolofguam.com/"
export const HAFA_CODE_URL = "https://code.shimizu-technology.com/"

export const UOG_PROOF_SENTENCE =
  'In July 2025, Leon led two introductory AI workshops ("Intro to AI for Staff Productivity", July 9–10, 2025) for University of Guam staff.'

export const LESSON_FORMAT_SUMMARY =
  "Recorded lessons come in 6–8 minute parts, 12 minutes at most, with word captions and adjustable playback speed."

export type CourseKey = "Python Fundamentals" | "AI for Everyone" | "Advanced AI"

export const COURSE_OPTIONS: readonly CourseKey[] = [
  "Python Fundamentals",
  "AI for Everyone",
  "Advanced AI",
] as const

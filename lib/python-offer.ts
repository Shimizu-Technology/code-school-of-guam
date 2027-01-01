import { COURSE_LAUNCH } from "./course-launch"

export { COURSE_INTEREST_HREF } from "./course-launch"

export const SITE_PROMISE = "Learn practical coding and AI from Guam engineers."
export const COURSE_DESCRIPTION = `${SITE_PROMISE} Python Fundamentals opens ${COURSE_LAUNCH.python.openingDate} (Guam time). Explore all three self-paced courses.`
export const PYTHON_ENROLLMENT = `Public enrollment is closed. Enrollment for Python Fundamentals opens ${COURSE_LAUNCH.python.openingDate} (Guam time).`
export const PYTHON_STATUS = `Public enrollment is closed. The course opens ${COURSE_LAUNCH.python.openingDate} (Guam time). Enrollment opens that day.`
export const PYTHON_UPDATES_LABEL = COURSE_LAUNCH.python.updateLabel
export const PYTHON_UPDATES_HREF = COURSE_LAUNCH.python.interestHref
export const CSG_LEARN_URL = "https://learn.codeschoolofguam.com/"
export const HAFA_CODE_URL = "https://code.shimizu-technology.com/"

export const UOG_PROOF_SENTENCE =
  'In July 2025, Leon led two introductory AI workshops ("Intro to AI for Staff Productivity", July 9–10, 2025) for University of Guam staff.'

export const PYTHON_AI_VOICE_DISCLOSURE =
  "Leon writes and checks every lesson. The lessons are narrated with an AI voice so he can make more of them and keep them current. Your questions and reviews always come from Leon and the CSG team."

export const LESSON_FORMAT_SUMMARY =
  "Recorded lessons come in 6–8 minute parts, 12 minutes at most, with word captions and adjustable playback speed."

export type CourseKey = "Python Fundamentals" | "AI for Everyone" | "Advanced AI"

export const COURSE_OPTIONS: readonly CourseKey[] = [
  "Python Fundamentals",
  "AI for Everyone",
  "Advanced AI",
] as const

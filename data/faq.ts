import { advanced, AI_OPENINGS, BOOTCAMP_TUITION, everyone } from "@/lib/facts"
import { PYTHON_OPENING_WEEK, PYTHON_SIGNUP } from "@/lib/course-launch"

export interface FaqLink {
  label: string
  href: string
}

export interface FaqItem {
  /** An address of its own, for a page that links to this answer. */
  id?: string
  question: string
  answer: string
  links?: FaqLink[]
}

export interface FaqGroup {
  id: string
  title: string
  items: FaqItem[]
}

const pythonAge = PYTHON_SIGNUP.open
  ? "Python Fundamentals is for anyone 13 or older. A parent or guardian must handle enrollment and payment for learners under 18."
  : "Python Fundamentals is for anyone 13 or older. When enrollment opens, a parent or guardian must handle enrollment and payment for learners under 18. For updates, ask them to join the interest list with their own email address."

// Opening-week line (Feb 6–15, 2027): remove after Feb 15.
const PYTHON_AGE_REQUIREMENT = `${pythonAge} ${PYTHON_OPENING_WEEK}`

/** Answers that belong to a course. They are on the course pages (fromFaq), not on /faq. */
export const courseAnswers: FaqItem[] = [
  {
    question: "Do I need prior coding experience?",
    answer: "No. Python Fundamentals and AI for Everyone both start from the basics with no prior coding experience required. Advanced AI is for working adults who already use chat AI, with no coding needed.",
  },
  {
    question: "Is there an age requirement?",
    answer: PYTHON_AGE_REQUIREMENT,
  },
  {
    question: "Can I take a course from outside Guam?",
    answer: "Yes, if you live in the United States or its territories, the Federated States of Micronesia, Palau or the Marshall Islands. Our courses are self-paced online. All opening dates are in Guam time. Once a course opens, you can choose when to start.",
  },
  {
    question: "How long do I have access to course materials?",
    answer: "Access periods depend on the specific course or cohort. We provide the exact access and support terms in writing before payment.",
  },
  {
    question: "Is there a refund policy?",
    answer: "Refund terms depend on the course or cohort. We provide the applicable written refund policy before payment.",
  },
]

/** /faq: what a course page doesn't answer. The group ids are addresses other pages and old links use. */
export const faqGroups: FaqGroup[] = [
  {
    id: "choosing-a-path",
    title: "Choosing a path",
    items: [
      {
        question: "Can I enroll in Python Fundamentals now?",
        answer: PYTHON_SIGNUP.open
          ? `${PYTHON_SIGNUP.status} ${PYTHON_AGE_REQUIREMENT} ${PYTHON_SIGNUP.label}.`
          : `${PYTHON_SIGNUP.status} You can start at your own pace after it opens. ${PYTHON_AGE_REQUIREMENT} ${PYTHON_SIGNUP.label} by email.`,
        links: [{ label: PYTHON_SIGNUP.label, href: PYTHON_SIGNUP.href }],
      },
      {
        question: "How can I get updates about the AI courses?",
        answer: `${AI_OPENINGS} Join the email list to hear when sign-ups open.`,
        links: [everyone, advanced].map(course => ({ label: course.title, href: course.interestHref })),
      },
      {
        question: "Do you offer workshops for schools or companies?",
        answer: "Yes. Visit For Teams to see our workshop formats (Workplace AI sessions, AI for Teachers PD, and Parent & guardian nights). All team workshops are scoped and quoted by inquiry.",
        links: [{ label: "For Teams", href: "/for-teams" }],
      },
      {
        question: "What is the difference between these courses and the full bootcamp?",
        answer: "These courses focus on individual skills. The March 2026 full bootcamp covered frontend, backend, databases, and AI over larger multi-month projects. That cohort is closed, and its details live in the bootcamp archive.",
        links: [{ label: "bootcamp archive", href: "/programs" }],
      },
      {
        question: "Is the full bootcamp open?",
        answer: "The March 2026 full bootcamp is closed to new students. We have not announced another cohort.",
      },
    ],
  },
  {
    id: "learning-and-support",
    title: "Learning and support",
    items: [
      {
        question: "How do I log in if I'm already a student or alumnus?",
        answer: "Use Student login in the menu or the top bar to open Hafa Class (formerly CSG Learn), where enrolled students and alumni access lessons, exercises, and feedback.",
        links: [{ label: "Hafa Class", href: "https://learn.codeschoolofguam.com/" }],
      },
      {
        id: "internship",
        question: "How does the internship work?",
        answer: "Some graduates have practiced on real software through Shimizu Technology. Internships, contracts, teaching roles, and jobs depend on available projects and each graduate's readiness; none is guaranteed by completing a course or the bootcamp. Any defined internship for a future cohort will be described in that cohort's written offer.",
      },
      {
        question: "Can I reach out for support after a course ends?",
        answer: "You can contact us after a course ends. The period and type of review and support included with enrollment will be described in that course's written terms.",
      },
      {
        question: "What resources do you recommend to get started right now?",
        answer: "Try the Python you can change and run on our homepage, or open our browser coding workspace Hafa Code to experiment with no installation.",
        links: [{ label: "Hafa Code", href: "https://code.shimizu-technology.com" }],
      },
    ],
  },
  {
    // /policies redirects here.
    id: "tuition-and-policies",
    title: "Tuition and policies",
    items: [
      {
        question: "What did the March 2026 bootcamp cost?",
        answer: `${BOOTCAMP_TUITION}. The bootcamp archive shows what it covered. We have not announced tuition for a future cohort.`,
        links: [{ label: "bootcamp archive", href: "/programs" }],
      },
      {
        question: "Do you offer payment plans?",
        answer: "Payment options depend on the specific offer. The March 2026 bootcamp had installment options; terms for future courses or cohorts will be published in writing before payment.",
      },
      {
        question: "What is the attendance policy?",
        answer: "Attendance expectations depend on the course or cohort. We provide them, including any policy for missed live sessions, in the written terms for that offer before payment.",
      },
      {
        question: "How can I access written terms or privacy details?",
        answer: "Read our Privacy notice for website forms and analytics, or email codeschoolofguam@gmail.com for the written terms that apply to a specific cohort or course.",
        links: [{ label: "Privacy notice", href: "/privacy" }],
      },
    ],
  },
]

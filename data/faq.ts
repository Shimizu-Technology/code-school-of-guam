import { PYTHON_STATUS, PYTHON_UPDATES_HREF, PYTHON_UPDATES_LABEL } from "@/lib/python-offer"

export interface FaqLink {
  label: string
  href: string
}

export interface FaqItem {
  question: string
  answer: string
  links?: FaqLink[]
}

export interface FaqGroup {
  id: string
  title: string
  description: string
  items: FaqItem[]
}

export const faqGroups: FaqGroup[] = [
  {
    id: "choosing-a-path",
    title: "Choosing a path",
    description: "Focused courses, the full bootcamp, and who each is for.",
    items: [
      {
        question: "What is the difference between a focused course and the full bootcamp?",
        answer: "A focused course teaches one subject through short lessons, practice, and a bounded project with instructor review. The March 2026 bootcamp covered frontend, backend, databases, and AI through larger projects. That cohort is closed."
      },
      {
        question: "Can I enroll in Python Fundamentals now?",
        answer: `${PYTHON_STATUS} Public enrollment is closed. ${PYTHON_UPDATES_LABEL} by email.`,
        links: [{ label: PYTHON_UPDATES_LABEL, href: PYTHON_UPDATES_HREF }],
      },
      {
        question: "Do I need prior coding experience?",
        answer: "Python Fundamentals starts with the basics and welcomes beginners."
      },
      {
        question: "Is there an age requirement?",
        answer: "The invitation-only Python Fundamentals group is for adults. We will publish eligibility for the self-paced version before enrollment opens."
      },
      {
        question: "Can I take a course from outside Guam?",
        answer: "We will share any location requirements for the self-paced Python Fundamentals course before enrollment opens."
      },
      {
        question: "Will there be a self-paced option?",
        answer: PYTHON_STATUS,
      },
      {
        question: "Is the full bootcamp open?",
        answer: "The March 2026 full bootcamp is closed to new students. We have not announced another cohort."
      },
    ],
  },
  {
    id: "learning-and-support",
    title: "Learning and support",
    description: "Schedule, equipment, teaching, resources, and opportunities after the program.",
    items: [
      {
        question: "Why did the full bootcamp teach Ruby on Rails?",
        answer: "Ruby on Rails was part of the full bootcamp because it lets learners build and understand a complete web application."
      },
      {
        question: "Do I need to have a Mac to join the program?",
        answer: "You can write and run Python in Hafa Code through a browser. You do not need a Mac for that."
      },
      {
        question: "Are the classes held in-person or online?",
        answer: "The March 2026 full bootcamp began with live Zoom sessions, structured online practice, and mentorship; enrolled students now follow individual completion or restart schedules. Python Fundamentals uses Hafa Code for browser practice. We will share course terms before public enrollment opens."
      },
      {
        question: "How does the internship work?",
        answer: "Some graduates have practiced on real software through Shimizu Technology. Internships, contracts, teaching roles, and jobs depend on available projects and each graduate's readiness; none is guaranteed by completing a course or the bootcamp. Any defined internship for a future cohort will be described in that cohort's written offer."
      },
      {
        question: "How long do I have access to the class recordings?",
        answer: "Recording and resource access depends on the specific course or cohort. We will provide the access period in its written terms before payment."
      },
      {
        question: "Can I reach out for support after the program ends?",
        answer: "You can contact us after a course ends. The period and type of instructor support included with enrollment will be described in that offer's written terms."
      },
      {
        question: "Are there opportunities to become a teaching assistant?",
        answer: "Outstanding graduates may be considered for paid teaching roles when openings exist. Completing a course or the bootcamp does not guarantee a position."
      },
      {
        question: "What is the hybrid format?",
        answer: "The original March 2026 full bootcamp schedule used live Zoom classes on Tuesday and Thursday, structured practice during the week, and mentorship. Enrolled learners now follow individual completion or restart schedules."
      },
      {
        question: "What AI tools will I learn?",
        answer: "The full bootcamp has taught a progression from coding fundamentals to building AI-powered applications. Specific tools and any paid software licenses depend on the cohort's curriculum and written offer. Python Fundamentals starts with beginner Python and does not require prior AI experience."
      },
      {
        question: "Do I need to know anything about AI before starting?",
        answer: "No prior AI knowledge is needed for Python Fundamentals. The full bootcamp has introduced AI after core coding skills; a future cohort's exact AI curriculum will be described with its offer."
      },
      {
        question: "What resources do you recommend to get started with coding?",
        answer: "We recommend trying Python directly in our browser tool Hafa Code, or exploring free coding platforms like freeCodeCamp to practice coding concepts in-browser before starting.",
        links: [{ label: "Hafa Code", href: "https://code.shimizu-technology.com" }],
      },
    ],
  },
  {
    // /policies redirects here.
    id: "tuition-and-policies",
    title: "Tuition and policies",
    description: "Prices and written terms for a specific course or cohort.",
    items: [
      {
        question: "What did the March 2026 bootcamp cost?",
        answer: "The bootcamp archive lists tuition for the closed March 2026 cohort. The school has not announced tuition for a future cohort.",
        links: [{ label: "bootcamp archive", href: "/programs" }],
      },
      {
        question: "Do you offer payment plans?",
        answer: "Payment options depend on the specific offer. The March 2026 bootcamp had installment options; terms for a future cohort have not been announced. Ask us for the current written terms before making a payment."
      },
      {
        question: "What is the attendance policy?",
        answer: "Attendance expectations depend on the course or cohort. We will provide them, including any consequences of missed sessions, in the written terms for that offer before payment."
      },
      {
        question: "Is there a refund policy?",
        answer: "Refund and deposit terms depend on the course or cohort. We will provide the applicable policy in writing before payment."
      },
      {
        question: "How can I access the policies?",
        answer: "Please email codeschoolofguam@gmail.com for the written terms that apply to your specific cohort or course. We will show the applicable access, meeting, and refund terms before accepting payment for a new offer."
      }
    ],
  },
]

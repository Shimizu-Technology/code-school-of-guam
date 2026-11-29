import { COURSE_INTEREST_HREF, LESSON_FORMAT_SUMMARY, PYTHON_STATUS, PYTHON_UPDATES_HREF, PYTHON_UPDATES_LABEL } from "@/lib/python-offer"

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
    description: "Python Fundamentals, AI for Everyone, Advanced AI, team workshops, and the bootcamp archive.",
    items: [
      {
        question: "What courses is Code School of Guam offering?",
        answer: "We are preparing three courses on one shared interest list: Python Fundamentals (beginner coding in the browser), AI for Everyone (short live classes for adults, older adults, teachers, and kids through schools), and Advanced AI (4 live labs on practical AI workflows with Leon on camera). Join the course interest list to hear when dates open.",
        links: [{ label: "course interest list", href: COURSE_INTEREST_HREF }],
      },
      {
        question: "Can I enroll in Python Fundamentals now?",
        answer: `${PYTHON_STATUS} Public enrollment is closed. ${PYTHON_UPDATES_LABEL} by email.`,
        links: [{ label: PYTHON_UPDATES_LABEL, href: PYTHON_UPDATES_HREF }],
      },
      {
        question: "Do I need prior coding experience?",
        answer: "No. Python Fundamentals and AI for Everyone both start from the basics with no prior coding experience required. Advanced AI is designed for working adults who already use chat AI.",
      },
      {
        question: "Who is AI for Everyone for, and can kids join?",
        answer: "AI for Everyone runs as short live classes for adults, older adults, teachers, and kids or teens. Youth sessions are offered only through schools or community hosts with adult supervision and guardian consent, never through direct minor sign-ups.",
      },
      {
        question: "What is Advanced AI?",
        answer: "Advanced AI is a series of 4 live labs taught by Leon Shimizu on camera, showing how he actually works with AI tools like T3, Codex, and Claude to automate repeat work, inspect logs, and keep human review in the loop.",
      },
      {
        question: "Do you offer workshops for schools or companies?",
        answer: "Yes. Visit For Teams to see our workshop formats (Workplace AI sessions, AI for Teachers PD, Parent & guardian nights, community sessions, and intro coding labs). All team workshops are scoped and quoted by inquiry.",
        links: [{ label: "For Teams", href: "/for-teams" }],
      },
      {
        question: "What is the difference between these courses and the full bootcamp?",
        answer: "Each current course focuses on one practical skill with checkpoints and feedback. The March 2026 full bootcamp covered frontend, backend, databases, and AI over larger multi-month projects. That cohort is closed, and its details live in the bootcamp archive.",
        links: [{ label: "bootcamp archive", href: "/programs" }],
      },
      {
        question: "Is there an age requirement?",
        answer: "The invitation-only Python Fundamentals group and our direct interest lists are for adults (18 or older). Parents or guardians can join the interest list on a child's behalf, and youth sessions run only through schools or community hosts.",
      },
      {
        question: "Can I take a course from outside Guam?",
        answer: "Live sessions run in Guam time (ChST). We will share any location and schedule requirements for each course before public enrollment opens.",
      },
      {
        question: "Will there be a self-paced Python option?",
        answer: PYTHON_STATUS,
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
    description: "Lesson format, browser practice, tools, feedback, and opportunities after a course.",
    items: [
      {
        question: "How are lessons structured?",
        answer: `${LESSON_FORMAT_SUMMARY} Every course includes practice checkpoints and real feedback from Guam engineers. Live classes (AI for Everyone, Advanced AI, and team workshops) are always taught live by Leon.`,
      },
      {
        question: "Do I need to install software or have a Mac?",
        answer: "No. For Python Fundamentals, you write and run Python directly in your browser using Hafa Code — nothing to install, and you do not need a Mac. Lessons and project feedback live in CSG Learn.",
        links: [{ label: "Hafa Code", href: "https://code.shimizu-technology.com" }],
      },
      {
        question: "Are classes held in-person or online?",
        answer: "Format depends on the course: Python Fundamentals uses CSG Learn and Hafa Code in the browser (an invited group first, then self-paced); AI for Everyone and team workshops run live on Guam or online; Advanced AI runs as 4 live labs in Guam time. Exact schedules are shared before enrollment opens.",
      },
      {
        question: "How do I log in if I'm already a student or alumnus?",
        answer: "Use Student Login in the top navigation to open CSG Learn, where enrolled students and alumni access lessons, exercises, and feedback.",
        links: [{ label: "CSG Learn", href: "https://learn.codeschoolofguam.com/" }],
      },
      {
        question: "Why did the full bootcamp teach Ruby on Rails?",
        answer: "Ruby on Rails was part of the full bootcamp because it lets learners build and understand a complete web application.",
      },
      {
        question: "How does the internship work?",
        answer: "Some graduates have practiced on real software through Shimizu Technology. Internships, contracts, teaching roles, and jobs depend on available projects and each graduate's readiness; none is guaranteed by completing a course or the bootcamp. Any defined internship for a future cohort will be described in that cohort's written offer.",
      },
      {
        question: "How long do I have access to course materials?",
        answer: "Access periods depend on the specific course or cohort. We provide the exact access and support terms in writing before payment.",
      },
      {
        question: "Can I reach out for support after a course ends?",
        answer: "You can contact us after a course ends. The period and type of review and support included with enrollment will be described in that course's written terms.",
      },
      {
        question: "What AI tools are covered in Advanced AI?",
        answer: "Advanced AI demonstrates Leon's real daily workflow with tools like T3, Codex, and Claude. Before enrollment opens, we will publish the exact accounts and any paid tool plans required. No paid AI subscription is needed for Python Fundamentals.",
      },
      {
        question: "What resources do you recommend to get started right now?",
        answer: "Try editing and running the Python editor right on our homepage, or open our browser coding workspace Hafa Code to experiment with no installation.",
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
        question: "Are course prices published yet?",
        answer: "No. Public enrollment is closed while Python Fundamentals, AI for Everyone, and Advanced AI are being prepared. We will share pricing and full written terms before opening checkout. Team and school workshops are quoted by inquiry.",
      },
      {
        question: "What did the March 2026 bootcamp cost?",
        answer: "The bootcamp archive lists tuition for the closed March 2026 cohort. The school has not announced tuition for a future cohort.",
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
        question: "Is there a refund policy?",
        answer: "Refund terms depend on the course or cohort. We provide the applicable written refund policy before payment.",
      },
      {
        question: "How can I access written terms or privacy details?",
        answer: "Read our Privacy notice for website forms and analytics, or email codeschoolofguam@gmail.com for the written terms that apply to a specific cohort or course.",
        links: [{ label: "Privacy notice", href: "/privacy" }],
      },
    ],
  },
]

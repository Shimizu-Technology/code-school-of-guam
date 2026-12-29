import { COURSE_LAUNCH, COURSE_LAUNCH_WINDOW } from "@/lib/course-launch"
import { COURSE_INTEREST_HREF, PYTHON_UPDATES_HREF, PYTHON_UPDATES_LABEL } from "@/lib/python-offer"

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
        answer: `Three self-paced courses are planned for ${COURSE_LAUNCH_WINDOW}: Python Fundamentals for beginner coding, ${COURSE_LAUNCH["ai-for-everyone"].displayTitle} for everyday AI tasks and checking answers, and Advanced AI for handing a repeating task to AI safely. Join the course interest list for updates.`,
        links: [{ label: "course interest list", href: COURSE_INTEREST_HREF }],
      },
      {
        question: "Can I enroll in Python Fundamentals now?",
        answer: `Public enrollment is closed. Python Fundamentals is planned to open ${COURSE_LAUNCH.python.openingDate} (Guam time), and you can start at your own pace after it opens. ${PYTHON_UPDATES_LABEL} by email.`,
        links: [{ label: PYTHON_UPDATES_LABEL, href: PYTHON_UPDATES_HREF }],
      },
      {
        question: "Do I need prior coding experience?",
        answer: "No. Python Fundamentals and AI for Everyone both start from the basics with no prior coding experience required. Advanced AI is for working adults who already use chat AI, with no coding needed.",
      },
      {
        question: "Who is AI for Everyone for, and can kids join?",
        answer: "The self-paced course is for adults who are new to AI, including older adults. Contact us through For Teams about versions for teachers and senior centers, or about supervised youth workshops.",
        links: [{ label: "For Teams", href: "/for-teams" }],
      },
      {
        question: "What is Advanced AI?",
        answer: `Advanced AI is a planned self-paced course for working adults who already use chat AI, with no coding needed. ${COURSE_LAUNCH["advanced-ai"].summary} It is planned to open ${COURSE_LAUNCH["advanced-ai"].openingDate} (Guam time). ${COURSE_LAUNCH["advanced-ai"].offer}.`,
      },
      {
        question: "Do you offer workshops for schools or companies?",
        answer: "Yes. Visit For Teams to see our workshop formats (Workplace AI sessions, AI for Teachers PD, and Parent & guardian nights). All team workshops are scoped and quoted by inquiry.",
        links: [{ label: "For Teams", href: "/for-teams" }],
      },
      {
        question: "What is the difference between these courses and the full bootcamp?",
        answer: "The 2027 courses focus on individual skills. The March 2026 full bootcamp covered frontend, backend, databases, and AI over larger multi-month projects. That cohort is closed, and its details live in the bootcamp archive.",
        links: [{ label: "bootcamp archive", href: "/programs" }],
      },
      {
        question: "Is there an age requirement?",
        answer: "The course interest list is for adults 18 or older. If you’re under 18, ask a parent or guardian to sign up using their own email address.",
      },
      {
        question: "Can I take a course from outside Guam?",
        answer: "Yes, if you live in the United States or its territories, the Federated States of Micronesia, Palau or the Marshall Islands. The 2027 courses are self-paced online. The planned opening dates are Guam dates. Once a course opens, you can choose when to start.",
      },
      {
        question: "When is self-paced Python planned to open?",
        answer: `Python Fundamentals is planned to open ${COURSE_LAUNCH.python.openingDate} (Guam time). Once it opens, you can start at your own pace.`,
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
        answer: `Python Fundamentals includes 13 short captioned videos, a short intro from Leon, and browser exercises in Hafa Code. ${COURSE_LAUNCH["ai-for-everyone"].displayTitle} has eight short captioned parts with Leon on camera, a free intro, and printable cards, with a suggested pace of ${COURSE_LAUNCH["ai-for-everyone"].pace}.`,
      },
      {
        question: "Do I need to install software or have a Mac?",
        answer: `For Python Fundamentals, you write and run Python directly in your browser using Hafa Code — nothing to install, and you do not need a Mac. Lessons and project feedback live in Hafa Class (formerly CSG Learn). For Advanced AI: ${COURSE_LAUNCH["advanced-ai"].requirements}`,
        links: [{ label: "Hafa Code", href: "https://code.shimizu-technology.com" }],
      },
      {
        question: "Are classes held in-person or online?",
        answer: "The 2027 courses are self-paced online. Schools, workplaces, and community groups can ask about live workshops through For Teams.",
      },
      {
        question: "How do I log in if I'm already a student or alumnus?",
        answer: "Use Student Login in the top navigation to open Hafa Class (formerly CSG Learn), where enrolled students and alumni access lessons, exercises, and feedback.",
        links: [{ label: "Hafa Class", href: "https://learn.codeschoolofguam.com/" }],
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
        answer: `Full course details are coming. ${COURSE_LAUNCH["advanced-ai"].summary} ${COURSE_LAUNCH["advanced-ai"].example} ${COURSE_LAUNCH["advanced-ai"].requirements}`,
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
        answer: "Python Fundamentals is $229 one time and includes one written review of your finished project. AI for Everyone is $69 per adult and includes one written reply to a finished check card. Advanced AI details are coming. Public enrollment is closed, and we will share full written terms before enrollment opens.",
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

// Only reviewed, current sources are eligible for new chatbot embeddings.
// Bump this immutable version whenever a source changes. The embedding script
// refuses to overwrite a published version.
export const ACTIVE_KNOWLEDGE_VERSION = '2027-01-course-launch-v2';
// SHA-256 of each listed filename, NUL, file bytes, NUL in list order.
// Recompute and change this with every reviewed source update. The upload script
// refuses a mismatched bundle; different revisions cannot publish one manifest.
export const ACTIVE_KNOWLEDGE_SOURCE_SHA256 = '3dffdbdb9e84d175c46c1ef523be316fa640a591be7b59cdb0582b15c6d4d9b2';
export const ACTIVE_KNOWLEDGE_MANIFEST_ID = `${ACTIVE_KNOWLEDGE_VERSION}::${ACTIVE_KNOWLEDGE_SOURCE_SHA256}::manifest`;

export const ACTIVE_KNOWLEDGE_FILES = [
  'about.md',
  'current-offers-2027-01.md',
] as const;

// Keep the public chatbot useful while a new version of the index is populated.
// This contains only reviewed current facts; older policy files are not a fallback.
export const ACTIVE_KNOWLEDGE_FALLBACK = `Code School of Guam was founded by Leon Shimizu in 2024 to teach practical coding and AI from Guam engineers. Lessons and feedback live in CSG Learn (https://learn.codeschoolofguam.com/), browser coding runs in Hafa Code (https://code.shimizu-technology.com/), and real review comes from Leon and the CSG team.
All three January 2027 courses share one interest list at https://codeschoolofguam.com/courses#course-interest. Dates are planned Guam dates, and learners choose when to start once a course opens. Public enrollment is closed. Joining the list does not reserve a seat.
- Python Fundamentals is self-paced for adults new to coding. Planned opening: Saturday, January 16, 2027 (Guam time). The one-time adult price is $229, including one written review of the completed project. Learners work through 12 short captioned videos, practice in Hafa Code and build and test an expense report. Leon writes and checks every lesson. The recorded Python lessons are narrated with an AI voice. Questions and reviews come from Leon and the CSG team. Details: https://codeschoolofguam.com/courses/python-fundamentals. Updates: https://codeschoolofguam.com/courses?course=python#course-interest.
- AI for Everyone is a self-paced course for adults new to AI, including older adults. Planned opening: Saturday, January 23, 2027 (Guam time). The $59 adult course has six captioned videos with Leon on camera, printable cards and one written response to a completed fact-check card. Learners practice an everyday task, verify a claim against two sources and practice responding to scams. Teachers and senior-center organizers can ask about separate options through https://codeschoolofguam.com/for-teams. Details: https://codeschoolofguam.com/courses/ai-for-everyone. Updates: https://codeschoolofguam.com/courses?course=ai-for-everyone#course-interest.
- Advanced AI is a planned self-paced course for working adults who already use chat AI. Planned opening: Saturday, January 30, 2027 (Guam time). Turn a repeating task into a workflow with clear instructions and a human review step. Details coming. Updates: https://codeschoolofguam.com/courses?course=advanced-ai#course-interest.
For Teams: In July 2025, Leon led two introductory AI workshops ("Intro to AI for Staff Productivity", July 9–10, 2025) for University of Guam staff. Workplace AI sessions, AI for Teachers PD, and Parent & guardian nights are scoped and quoted by inquiry at https://codeschoolofguam.com/for-teams. Hosted older-adult or supervised youth sessions are scoped separately by inquiry.
The March 2026 full bootcamp began March 2 and is closed to new students. Enrolled students continue on individual completion or restart schedules. The historical tuition and curriculum are in the bootcamp archive at https://codeschoolofguam.com/programs. CSG has not announced another cohort.
Alanna Cruz is a CSG graduate who now works at DMR. Audreana Crane is a CSG graduate who teaches introductory coding at Father Dueñas Memorial School.
Some graduates have practiced on real software through Shimizu Technology. Internships, contracts, teaching roles, and jobs depend on available projects and each graduate's readiness; none is guaranteed by completing a course or bootcamp.
Access, meetings, rescheduling, and refund terms are specific to each offer and will be provided in writing before payment. Contact codeschoolofguam@gmail.com or +1 (671) 483-0219 for unannounced terms.`;

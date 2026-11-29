// Only reviewed, current sources are eligible for new chatbot embeddings.
// Bump this immutable version whenever a source changes. The embedding script
// refuses to overwrite a published version.
export const ACTIVE_KNOWLEDGE_VERSION = '2026-11-website-redesign-v2';
// SHA-256 of each listed filename, NUL, file bytes, NUL in list order.
// Recompute and change this with every reviewed source update. The upload script
// refuses a mismatched bundle; different revisions cannot publish one manifest.
export const ACTIVE_KNOWLEDGE_SOURCE_SHA256 = '68b4366b84a5a3df39a72f0750c866a385677c715296174e910ab089b2d161ac';
export const ACTIVE_KNOWLEDGE_MANIFEST_ID = `${ACTIVE_KNOWLEDGE_VERSION}::${ACTIVE_KNOWLEDGE_SOURCE_SHA256}::manifest`;

export const ACTIVE_KNOWLEDGE_FILES = [
  'about.md',
  'current-offers-2026-09.md',
] as const;

// Keep the public chatbot useful while a new version of the index is populated.
// This contains only reviewed current facts; older policy files are not a fallback.
export const ACTIVE_KNOWLEDGE_FALLBACK = `Code School of Guam was founded by Leon Shimizu in 2024 to teach practical coding and AI from Guam engineers. Lessons and feedback live in CSG Learn (https://learn.codeschoolofguam.com/), browser coding runs in Hafa Code (https://code.shimizu-technology.com/), and real review comes from Leon and the CSG team.
Three courses share one interest list at https://codeschoolofguam.com/courses#course-interest (public enrollment is closed; no prices or dates announced yet; joining does not reserve a seat):
- Python Fundamentals: starts with a small invitation-only group for adults, with a self-paced version coming. No experience or software install required. Learners build and explain an expense-and-budget program in Hafa Code. Recorded lessons come in 6–8 minute parts (12 minutes at most) with captions and adjustable speed. Leon writes and checks every lesson; the recorded Python lessons are narrated with an AI voice, and questions and reviews always come from Leon and the CSG team. Updates: https://codeschoolofguam.com/courses/python-fundamentals#interest.
- AI for Everyone: short live classes for adults, older adults, teachers, and kids (only through schools or community hosts with guardian consent). Always taught live in Leon's own voice. Hands-on: try it, catch it being wrong, check it against a real source, and learn what to keep private. Details: https://codeschoolofguam.com/courses/ai-for-everyone.
- Advanced AI: 4 live labs taught by Leon on camera showing how he actually works with AI tools like T3, Codex, and Claude to automate repeat work with logs and human review. Details: https://codeschoolofguam.com/courses/advanced-ai.
For Teams: In July 2025, Leon led two introductory AI workshops ("Intro to AI for Staff Productivity", July 9–10, 2025) for University of Guam staff. Workplace AI sessions, AI for Teachers PD, and Parent & guardian nights are scoped and quoted by inquiry at https://codeschoolofguam.com/for-teams. Hosted older-adult or supervised youth sessions are scoped separately by inquiry.
The March 2026 full bootcamp began March 2 and is closed to new students. Enrolled students continue on individual completion or restart schedules. The historical tuition and curriculum are in the bootcamp archive at https://codeschoolofguam.com/programs. CSG has not announced another cohort.
Alanna Cruz is a CSG graduate who now works at DMR. Audreana Crane is a CSG graduate who teaches introductory coding at Father Dueñas Memorial School.
Some graduates have practiced on real software through Shimizu Technology. Internships, contracts, teaching roles, and jobs depend on available projects and each graduate's readiness; none is guaranteed by completing a course or bootcamp.
Access, meetings, rescheduling, and refund terms are specific to each offer and will be provided in writing before payment. Contact codeschoolofguam@gmail.com or +1 (671) 483-0219 for unannounced terms.`;

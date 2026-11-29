// Only reviewed, current sources are eligible for new chatbot embeddings.
// Bump this immutable version whenever a source changes. The embedding script
// refuses to overwrite a published version.
export const ACTIVE_KNOWLEDGE_VERSION = '2026-11-public-offer-accuracy-v1';
// SHA-256 of each listed filename, NUL, file bytes, NUL in list order.
// Recompute and change this with every reviewed source update. The upload script
// refuses a mismatched bundle; different revisions cannot publish one manifest.
export const ACTIVE_KNOWLEDGE_SOURCE_SHA256 = '64d3c28d11814cb3cc801460061340215b89a224d59e5da24bc865fdd4dfdb9c';
export const ACTIVE_KNOWLEDGE_MANIFEST_ID = `${ACTIVE_KNOWLEDGE_VERSION}::${ACTIVE_KNOWLEDGE_SOURCE_SHA256}::manifest`;

export const ACTIVE_KNOWLEDGE_FILES = [
  'about.md',
  'current-offers-2026-09.md',
] as const;

// Keep the public chatbot useful while a new version of the index is populated.
// This contains only reviewed current facts; older policy files are not a fallback.
export const ACTIVE_KNOWLEDGE_FALLBACK = `Code School of Guam was founded by Leon Shimizu in 2024. It is preparing a beginner Python course and has run full software development bootcamps.
The March 2026 full bootcamp began March 2 and is closed to new students. Enrolled students continue on individual completion or restart schedules. The historical tuition and curriculum are in the bootcamp archive at https://codeschoolofguam.com/programs. CSG has not announced another cohort. To hear if one is scheduled, visit https://codeschoolofguam.com/interest.
Python Fundamentals starts with a small invitation-only group for adults. A self-paced version is coming. Public enrollment is closed. Learners practice with Hafa Code in the browser and build and explain an expense-summary program. No prior coding experience or AI subscription is required. Get Python updates at https://codeschoolofguam.com/courses/python-fundamentals#interest. The list does not reserve a seat.
Alanna Cruz is a CSG graduate who now works at DMR. Audreana Crane is a CSG graduate who teaches introductory coding at Father Dueñas Memorial School.
Some graduates have practiced on real software through Shimizu Technology. Internships, contracts, teaching roles, and jobs depend on available projects and each graduate's readiness; none is guaranteed by completing a course or bootcamp.
Access, meetings, rescheduling, and refund terms are specific to each offer and will be provided in writing before payment. Contact codeschoolofguam@gmail.com or +1 (671) 483-0219 for unannounced terms.`;

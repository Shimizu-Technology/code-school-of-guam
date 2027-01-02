# Code School of Guam website

## Isolated development and runtime ownership

Use a dedicated branch and worktree for each independently writable task. Preserve the canonical checkout and unrelated files. Follow the shared Shimizu PR workflow and local development lifecycle. No application server, database, container, simulator, or browser tab is intentionally persistent.

- Install: `npm ci` with Node.js 24 (minimum 22.12).
- Development: `PORT=3000 npm run dev`.
- Production preview after build: `PORT=3000 npm start`.
- Both start scripts bind 127.0.0.1 and reject occupied ports. Choose a distinct PORT for concurrent work. Never stop the existing owner.
- Claim the exact process root and task-created browser tab in the hook-provided lifecycle session. Stop the claimed root with SIGTERM, verify its child server stopped, and release that exact resource. Do not perform session-wide cleanup while another agent owns active resources.
- No Docker or mobile simulator is needed. Leave borrowed and protected services unchanged.

## Required validation

Run `npm run check`: ESLint, TypeScript, current-knowledge identity/publication tests, mocked interest-form tests, production build, generated-route/link/asset tests, and dependency audit. Check changed journeys in a real browser at phone and desktop widths, including navigation, resize/scroll recovery, visible keyboard focus, reduced motion, and controlled form success/failure. Do not submit synthetic leads to production or invoke paid chatbot/embedding providers without an explicitly bounded plan.

GitHub Quality runs the complete gate on pull requests and main. Verify the current PR head, checks, and CodeRabbit review before merging. Main pushes deploy through Netlify.

## Public content contracts

The February–April 2027 self-paced courses use one public interest list and Guam opening dates: Python Fundamentals's February 6, 2027 opening is confirmed, and both AI dates are planned. Python Fundamentals (February 6, 2027) is $229 with one written review of the finished project, AI for Everyone: "Everyday AI, Checked" (February 27, 2027) is $69 per adult with teacher and senior-center versions by inquiry and no price shown, and Advanced AI (April 10, 2027) is "Details coming" with no price or checkout. Public enrollment is closed. The March 2026 full bootcamp is closed. Its $7,500 tuition and original schedule belong in the bootcamp archive at `/programs`; the FAQ also answers what it cost. Enrolled learners use individual completion or restart arrangements. Future full bootcamp dates, tuition, and schedule are unannounced. Interest lists do not reserve seats.

Keep all Netlify form names (`focused-courses-interest`, `python-fundamentals-interest`, `next-cohort-interest`, `partner-inquiry`), fields, consent, honeypots, and discovery HTML synchronized. Preserve routes and the chatbot's reviewed-source allowlist. Any knowledge source edit requires a new immutable version/hash and matching current fallback; external publication is separate and must not silently call paid providers. A missing manifest safely uses the reviewed fallback.

Tailwind 4 requires Safari 16.4+, Chrome 111+, or Firefox 128+. Check the complete UI after CSS/toolchain changes.

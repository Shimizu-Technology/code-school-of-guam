# Code School of Guam Website

This is the official website for the Code School of Guam, built using Next.js, React, and Tailwind CSS.

## Prerequisites

Before you begin, ensure you have the following installed on your local machine:

- Node.js 24 (minimum 22.12)
- npm compatible with your Node.js version

## Getting Started

To get the application running locally, follow these steps:

1. Clone the repository:
   ```bash
   git clone https://github.com/Shimizu-Technology/code-school-of-guam.git
   cd code-school-of-guam
   ```

2. Install the dependencies:
   ```bash
   npm ci
   ```

3. Create a `.env.local` file in the root directory and add the following environment variables:
   ```bash
   PINECONE_API_KEY=your_pinecone_api_key
   PINECONE_INDEX=csg-knowledge
   OPENAI_API_KEY=your_openai_api_key
   OPENROUTER_API_KEY=your_openrouter_api_key

   # Optional analytics
   NEXT_PUBLIC_POSTHOG_KEY=your_posthog_key
   NEXT_PUBLIC_POSTHOG_HOST=https://us.i.posthog.com
   ```

   Replace the values with your actual chatbot and analytics credentials.

4. Run the development server:
   ```bash
   PORT=3000 npm run dev
   ```

5. Open [http://localhost:3000](http://localhost:3000) in your browser to see the result.

## Building for Production

To create a production build, run:

```bash
npm run build
```

This will create an optimized production build in the `.next` folder.

## Deployment

This project is configured for deployment on Netlify. The `netlify.toml` file in the root directory contains the necessary configuration.

To deploy:

1. Push your changes to your GitHub repository.
2. Netlify will automatically deploy your site when changes are pushed to the main branch.

## Project Structure

- `app/`: Contains the main pages and layout components.
- `components/`: Reusable React components.
- `public/`: Static assets like images and the manifest file.
- `styles/`: Global CSS styles.

## Key Features

- Responsive design
- AI chatbot for admissions and program questions
- Flappy Bird game demo
- Shared Netlify interest form for the 2027 courses and a separate future bootcamp list
- FAQ accordion

## Contributing

If you'd like to contribute to this project, please fork the repository and create a pull request with your changes.

## License

This project is licensed under the MIT License.

## Validation and runtime cleanup

Run `npm run check` for lint, types, knowledge and mocked form tests, production build, generated routes/links/assets, and dependency audit. GitHub Quality runs the same gate. The preview command is `PORT=3000 npm start` after building; both server commands bind localhost and fail if the selected port is occupied. Use a distinct port for parallel work, claim the exact process and browser tab with the local development lifecycle, and stop/release only those resources after QA. See [AGENTS.md](AGENTS.md).

Netlify builds and GitHub Quality use Node.js 24. The application runtime remains Next.js 15. Standalone ESLint 9 runs TypeScript, React, hooks, accessibility, and Next source rules. The Next 14 static plugin is retained because newer plugins depend on an unpatched braces package; generated route checks and the runtime build also validate the Next 15 app. Tailwind 4 requires Safari 16.4+, Chrome 111+, or Firefox 128+. Existing published routes, current-offer facts, forms, and chat API remain the application contract.

Manrope and Newsreader are served locally from `public/fonts`; their SIL Open Font License files are included beside them. Purpose-sized WebP copies are used for referenced photos and product imagery; source originals remain available.


## Course interest list operations

Netlify Forms stores each `focused-courses-interest` signup as a dated submission and sends a submission notification email to the CSG Gmail inbox (`codeschoolofguam@gmail.com`). No course-update emails have been sent yet. When CSG begins sending course updates, emails will be sent with Resend from a Code School of Guam address, with an unsubscribe link in every email and replies routed to `codeschoolofguam@gmail.com`.

Before public collection, assign one CSG staff owner for the list. Addresses are copied from Netlify Forms into Resend **Contacts** (and assigned to the course-interest **Segment**) only when preparing to send updates — so a person who joined recently may not exist in Resend yet. Before any import or send:

- Group `focused-courses-interest` submissions by trimmed, lowercased email and use the newest valid consent record and course selections for each address. Keep the dated consent with that record.
- Exclude every address on the list owner's private do-not-email record, every **Unsubscribed** Contact in Resend, and all QA test signups.
- Never import older submissions unless their recorded consent covers these course updates.

**Private do-not-email record:** The CSG list owner keeps one private do-not-email file outside Git (in CSG's private operations drive, restricted to authorized staff). To keep a person who unsubscribed or asked for deletion from being re-added by a later export or import, record only the trimmed, lowercased email address and the date of the request — do not keep their name, role, course selections, or message copies.

**Resend terminology ([Manage Contacts](https://resend.com/docs/dashboard/contacts/manage-contacts)):** In the Resend Dashboard, individual recipients live in the **Contacts** view and groupings live in **Segments**. Removing a Contact from a **Segment** only removes them from that group — it does **not** delete the Contact. **Unsubscribed** is a separate status on the Contact that opts them out of Broadcasts without deleting the Contact.

### 1. Unsubscribe only (stop course-update emails)

Use this when someone clicks the unsubscribe link in an email or asks to stop receiving course updates without asking for deletion.

- **Scope:** Course-interest updates (`focused-courses-interest` and Resend **Contacts** / course-interest **Segment**). Leave unrelated workshop (`partner-inquiry`), bootcamp (`next-cohort-interest`), student, and other Gmail threads untouched.
- **Resend:** Go to the **Contacts** Dashboard view and search for the trimmed, lowercased email address.
  - If the Contact exists, click **More options** -> **Edit contact**, set their status to **Unsubscribed** (do not merely remove them from a Segment), and click **Save**.
  - If the person was never added to Resend, note that no Contact exists and move to the next step.
- **Do-not-email record:** Add the trimmed, lowercased email address and request date (nothing else) to the list owner's private do-not-email record so future Netlify exports and imports skip them.
- **Check it worked:** Search Resend **Contacts** for the email address and confirm it either shows **Unsubscribed** or returns 0 matches (if never imported), and confirm the address appears in the private do-not-email record.

### 2. Delete a course-interest signup

Use this when someone asks to delete their course-interest signup, or when removing a QA test signup from `focused-courses-interest`.

- **Scope:** Only the `focused-courses-interest` Netlify form, only Netlify submission notification emails for `focused-courses-interest` in `codeschoolofguam@gmail.com`, and the Resend Contact (if present and not used for another active list). Leave unrelated workshop (`partner-inquiry`), bootcamp (`next-cohort-interest`), legacy `python-fundamentals-interest`, student, and other Gmail mail untouched.
- **Netlify Forms:** Open the site in Netlify -> **Forms** -> `focused-courses-interest`. Search for the trimmed, lowercased email address in both verified submissions and **Spam**, and delete every matching submission.
- **CSG Gmail (`codeschoolofguam@gmail.com`):** Search specifically for `focused-courses-interest` notification copies for that address (for example `in:anywhere "focused-courses-interest" "<email>"`). Confirm each selected message is a course-interest form notification — leaving workshop, bootcamp, and unrelated threads alone — delete those messages, and permanently delete them from **Trash**.
- **Resend:** Go to the **Contacts** Dashboard view and search for the email address.
  - If the Contact exists, click **More options** -> **Delete contact** and confirm the deletion. (Do not only remove them from a **Segment** or toggle **Unsubscribed**; neither deletes the Contact.)
  - If the person was never added to Resend, confirm 0 matches and continue.
- **Local files and do-not-email record:** Remove the row from any local working CSV or export. For a real person's deletion request (not a QA test), keep only the trimmed, lowercased email address and request date in the list owner's private do-not-email record so a later import cannot re-add them.
- **Check it worked:** Confirm fresh searches return 0 matches in Netlify `focused-courses-interest` (including **Spam**), in Gmail (`in:anywhere "focused-courses-interest" "<email>"`), in Resend **Contacts**, and in local working CSVs. For a real person, confirm only their email address and request date appear in the private do-not-email record.

### 3. Delete everything we hold about a person

Use this only when a person explicitly asks CSG to delete all website form submissions, messages, and contact records held for their email address.

- **Scope:** All four website Netlify forms (`focused-courses-interest`, `python-fundamentals-interest`, `next-cohort-interest`, `partner-inquiry`), all matching messages for that exact email address in `codeschoolofguam@gmail.com`, any local working CSVs or exports, and the Resend Contact (if present). Match strictly on the exact trimmed, lowercased email address so unrelated mail for other people, workshops, or bootcamps is left untouched.
- **Netlify Forms:** Check all four forms (`focused-courses-interest`, `python-fundamentals-interest`, `next-cohort-interest`, `partner-inquiry`), including **Spam** in each form, and delete every submission matching the exact email address.
- **CSG Gmail (`codeschoolofguam@gmail.com`):** Search `in:anywhere "<email>"`, inspect the matching threads to confirm they belong only to that person, delete them, and permanently delete them from **Trash**.
- **Resend:** Go to the **Contacts** Dashboard view and search for the exact email address.
  - If the Contact exists, click **More options** -> **Delete contact** and confirm the deletion (removing from a **Segment** or setting **Unsubscribed** does not delete the Contact).
  - If the person was never added to Resend, confirm 0 matches and continue.
- **Local files and do-not-email record:** Remove matching rows from any local exports or working CSVs. Record only the trimmed, lowercased email address and request date in the list owner's private do-not-email record so a later import cannot re-add them (unless the person also asks not to be kept on a do-not-email list, in which case omit them there too).
- **Check it worked:** Confirm fresh searches return 0 matches across all four Netlify forms (including **Spam**), in Gmail (`in:anywhere "<email>"`), in Resend **Contacts**, and in local exports. Confirm the private do-not-email record holds at most the email address and request date (or nothing if they asked not to be listed there).

### 4. 90-day retention cleanup

Review the course interest list every 90 days (including 90 days after the final planned course opening on April 10, 2027) and remove expired course-interest signups and QA test records we no longer need. Rehearse this workflow and confirm the list owner before the first public signup.

- **Scope:** Only `focused-courses-interest` submissions in Netlify Forms, only `focused-courses-interest` notification emails in `codeschoolofguam@gmail.com`, course-interest **Contacts** in Resend, and local working CSVs. Leave unrelated workshop (`partner-inquiry`), bootcamp (`next-cohort-interest`), student, and other Gmail threads untouched.
- **Steps:**
  1. Identify expired `focused-courses-interest` signups, QA test records, and unsubscribed Contacts whose course-interest details no longer need to stay in Resend (once their email and request date are saved in the private do-not-email record).
  2. For each address to remove, delete its matching submissions in Netlify `focused-courses-interest` (including **Spam**) and its matching `focused-courses-interest` notification emails in Gmail (`in:anywhere "focused-courses-interest" "<email>"`, then permanently delete from **Trash**).
  3. In Resend **Contacts**, delete each matching Contact via **More options** -> **Delete contact** (or select multiple Contacts and click **Delete** in the bulk actions bar). Remember that removing Contacts from a **Segment** does not delete them. Skip any address that was never added to Resend.
  4. Delete obsolete local exports or working CSVs, and purge expired QA test addresses from the private do-not-email record while keeping real opt-out/deletion entries needed to prevent accidental re-import.
- **Check it worked:** Spot-check removed addresses in Netlify `focused-courses-interest` (including **Spam**), scoped Gmail search (`in:anywhere "focused-courses-interest" "<email>"`), and Resend **Contacts** to confirm 0 matches, confirm old CSV exports are deleted, and log the 90-day review date with the list owner.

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
   OPENROUTER_API_KEY=your_openrouter_api_key

   # Optional analytics
   NEXT_PUBLIC_POSTHOG_KEY=your_posthog_key
   NEXT_PUBLIC_POSTHOG_HOST=https://us.i.posthog.com
   ```

   Use a development key only for a deliberate live check. No key is needed for the build or automated tests.
   The assistant no longer uses embeddings. The separate legacy publication script still needs
   `OPENAI_API_KEY`, `PINECONE_API_KEY` and its existing `PINECONE_INDEX`. Leave the index and keys in place.
   Do not run the publication script for a chat update.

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
- `lib/`: Course facts, dates and prices, and the assistant's knowledge.

## Key Features

- Responsive design
- AI chatbot for admissions and program questions
- Flappy Bird game demo
- Shared Netlify interest form for the three self-paced courses and a separate future bootcamp list
- Programs people can change and run on Home and each course page

## Contributing

If you'd like to contribute to this project, please fork the repository and create a pull request with your changes.

## License

This project is licensed under the MIT License.

## Validation and runtime cleanup

Run `npm run check` for lint, types, knowledge and mocked form tests, production build, generated routes/links/assets, and dependency audit. GitHub Quality runs the same gate. The preview command is `PORT=3000 npm start` after building; both server commands bind localhost and fail if the selected port is occupied. Use a distinct port for parallel work, claim the exact process and browser tab with the local development lifecycle, and stop/release only those resources after QA. See [AGENTS.md](AGENTS.md).

Netlify builds and GitHub Quality use Node.js 24. The application runtime remains Next.js 15. Standalone ESLint 9 runs TypeScript, React, hooks, accessibility, and Next source rules. The Next 14 static plugin is retained because newer plugins depend on an unpatched braces package; generated route checks and the runtime build also validate the Next 15 app. Tailwind 4 requires Safari 16.4+, Chrome 111+, or Firefox 128+. Existing published routes, current-offer facts, forms, and chat API remain the application contract.

Schibsted Grotesk and Geist Mono come through `next/font`, so visitors load them from this site. The look lives in `app/site.css` (shared pieces and Home) and `app/inner.css` (header, footer and the other pages).

The Python on the site is real: MicroPython in a web worker (`public/python`, licenses beside it), loaded only when someone uses a program. `scripts/make_sky.py` works out Home's stars for the night Python Fundamentals opens, and `scripts/make_night.py` draws the star trails behind the other pages. `node scripts/make-share-cards.mjs <running site>` draws the share cards in `public/images/share`; only the Python card shows its confirmed opening date. The cards omit prices and tentative dates. If the Python date moves in `lib/course-launch.ts`, Home stops calling the sky "that night's" by itself; run `make_sky.py` for the new date and update `SKY_NIGHT` in `lib/facts.ts` to bring the line back.

Python Fundamentals opens February 6, 2027 (Guam time). AI for Everyone and Advanced AI are coming soon. Visitors can select either or both on the shared interest list. Course dates and prices come from `lib/course-launch.ts`. Replace `null` in a course’s `upcoming(null)` with its confirmed opening date when it’s announced.

## Course interest list operations

Assign one CSG staff member as list owner, and rehearse these steps with a test signup, before collecting real signups.

**Where a signup lives**

| Place | What's there |
| --- | --- |
| Netlify Forms, `focused-courses-interest` | Every signup, dated. Suspected spam sits in a separate **Spam** list. |
| Gmail, `codeschoolofguam@gmail.com` | A notification copy of each signup, from `formresponses@netlify.com`. |
| Resend **Contacts**, in the course-interest **Segment** | Only people we've copied over to send an update to. No course-update emails have been sent yet, so most people won't be here. |
| Private do-not-email record | The address and the request's date and time (Guam time), or "time unknown" for a link unsubscribe Resend didn't date, nothing else, for anyone who unsubscribed or asked to be deleted. The list owner keeps it outside Git. |
| Local exports | Any CSV used to prepare a send. Delete it after the send. |

**Rules for every step below**

- **Match addresses** after trimming spaces and lowercasing, in every place. The same person may have signed up twice with different capitals.
- **Change only course-interest records.** Leave the other forms (`next-cohort-interest`, `partner-inquiry`, the older `python-fundamentals-interest`), student mail and other conversations alone. Procedure 3 is the one exception.
- **In Gmail, work on single messages.** Gmail can group several people's notifications into one conversation. Open it, delete only this person's message with **Delete this message**, then delete it from **Trash**.
- **Tell course signups apart in Gmail.** Notifications from all four forms have the same subject and don't name the form. A course signup lists **Courses** and **Audience Role**, or **First Choice** if it's an old one.
- **Check for other Segments before touching a Resend Contact.** A Contact is shared by every Resend list we have. **Unsubscribed** stops all Broadcasts, and **Delete contact** removes the person from every list. Removing a Contact from a Segment only takes them off that list ([Resend docs](https://resend.com/docs/dashboard/contacts/manage-contacts)).
  - **Only in the course-interest Segment:** change the Contact as the procedure says.
  - **Also in another Segment we still send to:** take the Contact out of the course-interest Segment and change nothing else. Then check that the other Segment is still there.

### Before each import or send

1. Group the `focused-courses-interest` signups by address. Use each person's newest valid signup for their consent and course choices.
2. In Resend, look through the Contacts marked **Unsubscribed** and add anyone missing to the do-not-email record, with the time Resend shows they unsubscribed. If Resend doesn't show one, write "time unknown" instead of the time you noticed it. Then leave out everyone on the record, and QA tests.
3. Use an older signup only if its recorded consent covers these updates.

**When someone on the do-not-email record signs up again:** the form alone isn't enough, because anyone can type an address. Reply once to their signup from the CSG Gmail account and ask if they want course updates again. If they don't answer, leave them off. If they say yes, first check that they haven't asked to stop or be deleted since that reply: a newer request wins, so leave them on the record. Compare the request's time on the record with the time of their reply, both in Guam time. Gmail shows times in the account's time zone. If the entry says "time unknown", ask the list owner. Otherwise, if you can't tell which came first, treat the stop or deletion request as newer. If their yes is newer, look at their Contact before changing anything:

- **No Contact, or only in the course-interest Segment:** take them off the record, set the Contact (if there is one) back to subscribed, and keep the date of their reply with the signup.
- **Also in another Segment, and marked Unsubscribed:** change nothing and tell the list owner. Setting it back to subscribed would restart the other emails too, and they only said yes to course updates. The list owner can ask them about both.
- **Also in another Segment, and still subscribed:** take them off the record, add the Contact to the course-interest Segment, and keep the date of their reply.

### 1. Unsubscribe from course updates

Use this when someone asks in writing to stop course updates. If they say they used the link in an email, check that their Contact says **Unsubscribed**. If it does, leave it and go to step 2. If it doesn't, do step 1. These steps assume we don't use Resend's **Topics**; update them before anyone sets one up.

1. Find the Contact in Resend. If it exists, follow the other-Segments rule: set it to **Unsubscribed**, or take it out of the course-interest Segment.
2. Add the address and the request's date and time to the do-not-email record.

**Check:** the Contact is **Unsubscribed**, out of the course-interest Segment, or was never there, and the address is on the record.

### 2. Delete a course-interest signup

Use this when someone asks us to delete their course signup.

**For a QA test,** use an address that has never been used for a real signup. Then do steps 1 to 4 and skip step 5. If a test was sent with a real person's address, delete only that test submission and its notification, and leave everything else.

1. **Netlify:** delete every `focused-courses-interest` submission from that address, including in **Spam**.
2. **Gmail:** search `in:anywhere from:formresponses@netlify.com "<email>"` and delete each course signup notification it finds.
3. **Resend:** if there's a Contact, follow the other-Segments rule: delete it, or take it out of the course-interest Segment.
4. **Local exports:** remove the row.
5. **Do-not-email record:** add the address and the request's date and time.

**Check:** no matches are left in the `focused-courses-interest` form, its **Spam** list or local exports, and the Gmail search finds no course signups. The Contact is gone, or it's only in its other Segments.

### 3. Delete everything from our website forms and email

Use this only when someone asks us to delete everything we hold about them. First confirm the request came from that address.

1. **Netlify:** delete every submission from that address in all four forms, including **Spam**.
2. **Gmail:** search `in:anywhere "<email>"` and delete this person's messages one at a time. If a message is also about someone else, ask the list owner before deleting it, and tell the person what we kept and why.
3. **Resend Contact:** delete it, even if it's in other Segments.
4. **Emails already sent:** Resend keeps them for up to 30 days on its standard plans, and there's no button to delete one. If we've sent this person anything in that time, email Resend from the account's address, say it's an erasure request, and include the email IDs from the **Emails** page ([Resend's steps](https://resend.com/security/gdpr)).
5. **Local exports:** remove the rows.
6. **Do-not-email record:** add the address and the request's date and time. If they asked us not to keep even that, don't add it, and delete any entry that's already there.

This covers the website forms and the school inbox. If the person is also a student, send the request to the list owner, because student records live in Hafa Class (formerly CSG Learn).

**Check:** no matches in any form, **Spam**, Resend **Contacts** or local exports, and nothing in Gmail except a message the list owner decided to keep. The do-not-email record has one entry for them, or none if that's what they asked for.

### 4. Review the list every 90 days

Work through **signups, not addresses**: someone with an old signup may also have a newer one we still need.

1. In Resend, look through the Contacts marked **Unsubscribed** and add anyone missing to the do-not-email record, so someone who used the link since the last send counts in step 3. Record the time Resend shows they unsubscribed, or "time unknown" if it shows none.
2. Mark every QA test for deletion and set those aside. Then group the real signups by address.
3. Mark a real signup for deletion if it's an older copy of a newer real signup from the same person, from someone on the do-not-email record, or only for courses that opened more than 90 days ago. One exception: keep a signup made after the time on the person's do-not-email entry while you wait for their answer to the confirmation reply (see **Before each import or send**). If they haven't said yes by the next review, delete it then. To order the two, use the submission time Netlify shows for the signup, not its consent time, which comes from the visitor's device clock. Compare in Guam time. If the entry says "time unknown", don't delete the signup: send it to the list owner to review. If you can't tell which came first, keep the signup and ask the list owner to review it.
4. Delete each marked submission in Netlify, then its Gmail notification. Match them by address and by the consent time inside both (`consent_timestamp` in Netlify, **Consent Timestamp** in the email), not by when Gmail received it. The oldest signups have no consent time, so match those by address and the fields they list. Leave the signups you're keeping.
5. Delete a Contact only if none of that person's real signups are left, and follow the other-Segments rule.
6. Delete old local exports. Keep real entries on the do-not-email record.

**Check:** every marked signup is gone, every signup you kept is still in Netlify, and every kept person who was in Resend is still there. Write down the date of the review.


## Checking the website assistant

The widget requests newline-delimited JSON from `/api/chat`. A successful stream ends with
`{"done":true}`. Clients without that Accept header still get JSON. Closing the panel clears the
conversation. Only the last five complete exchanges are sent with a follow-up.

The approved course data, selected FAQ answers and school policies in `lib/chat-prompt.ts` are the
entire context. The legacy Pinecone bundle is separate from the website assistant. Keep the model
and named host together in `lib/chat-models.ts` so the privacy notice stays accurate. Check
[endpoint retention](https://openrouter.ai/api/v1/endpoints/zdr) and
[provider policies](https://openrouter.ai/docs/guides/routing/provider-selection) before switching.
Verify OpenRouter prompt logging and sharing are off before rollout. Requests pin the host,
require zero data retention and deny data collection. A rejected route must fail closed.

Before a prompt or facts change, review the expected facts in `scripts/chat-questions.ts`.
It includes the 24 January visitor turns and 18 additional cases. With approval for paid
calls, use a private directory outside the checkout and an authorized key file containing
an `OPENROUTER_API_KEY=` line. Alternatively omit the path and provide that variable to
the command only. Never put a key on the command line.

```sh
npm run chat:check -- estimate - all
npm run chat:check -- run "$RESULTS" haiku "$KEY_FILE"
npm run chat:check -- report "$RESULTS/<run>-haiku.jsonl"
```

Use `npm run chat:check -- spot "$RESULTS" haiku "$KEY_FILE"` for a separately authorized
two-question check of the course chooser and signup link. It shares the $2 cap and ledger
with the comparison, with a separate limit of two calls.
For an authorized signup regression check, use
`npm run chat:check -- signup "$RESULTS" haiku "$KEY_FILE"`. It runs four turns in one
conversation (Q3, Q11, Q5, Q3) under the same budget. Each response must include
the Python signup link. For an authorized regression pass, `affected` runs the two
Python examples, two phone questions and unsubscribe. `verify` runs the full 42 once.
`address` checks one Python string with a printed URL. These modes take the same
arguments as `spot` and have separate call counts in the same ledger. Report targeted checks separately from the full set.

Use `all` for the three-way comparison, or a comma-separated selection. Each full run uses
42 calls per model, at most two at a time, with no retries. Use the same results directory
and one process throughout. The ledger caps `run` comparisons at 200 calls and total spend at $2, including
a $0.50 reserve for the legacy baseline and $0.005 per unreported call. The separate
`scripts/chat-before.ts` captured that public baseline once. Do not replay it without separate approval.
No model calls run in CI.

Read each answer alongside the expected facts. Pattern checks can miss contradictions and
valid paraphrases. Copy flags are separate from the facts score. Times are milliseconds to
first word and completion. The cost per 1,000 single-question turns extrapolates returned
OpenRouter usage, including any prompt cache discounts. Keep the synthetic answers out of Git.
After review, increment the prompt version and update the digest in `tests/chat-route.test.tsx`.

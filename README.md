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

Assign one CSG staff member as list owner, and rehearse these steps with a test signup, before collecting real signups.

**Where a signup lives**

| Place | What's there |
| --- | --- |
| Netlify Forms, `focused-courses-interest` | Every signup, dated. Suspected spam sits in a separate **Spam** list. |
| Gmail, `codeschoolofguam@gmail.com` | A notification copy of each signup. |
| Resend **Contacts**, in the course-interest **Segment** | Only people we've copied over to send an update to. No course-update emails have been sent yet, so most people won't be here. |
| Private do-not-email record | The address and request date, nothing else, for anyone who unsubscribed or asked to be deleted. The list owner keeps it outside Git. |
| Local exports | Any CSV used to prepare a send. Delete it after the send. |

**Rules for every step below**

- **Match addresses** after trimming spaces and lowercasing, in every place. The same person may have signed up twice with different capitals.
- **Change only course-interest records.** Leave the other forms (`next-cohort-interest`, `partner-inquiry`, the older `python-fundamentals-interest`), student mail and other conversations alone. Procedure 3 is the one exception.
- **In Gmail, work on single messages.** Gmail can group several people's notifications into one conversation. Open it, delete only this person's message with **Delete this message**, then delete it from **Trash**.
- **Check for other Segments before touching a Resend Contact.** A Contact is shared by every Resend list we have. **Unsubscribed** stops all Broadcasts, and **Delete contact** removes the person from every list. Removing a Contact from a Segment only takes them off that list ([Resend docs](https://resend.com/docs/dashboard/contacts/manage-contacts)).
  - **Only in the course-interest Segment:** change the Contact as the procedure says.
  - **Also in another Segment we still send to:** take the Contact out of the course-interest Segment and change nothing else. Then check that the other Segment is still there.

### Before each import or send

1. Group the `focused-courses-interest` signups by address. Use each person's newest valid signup for their consent and course choices.
2. Leave out QA tests, everyone on the do-not-email record, and every **Unsubscribed** Contact.
3. Use an older signup only if its recorded consent covers these updates.

**When someone on the do-not-email record signs up again:** the form alone isn't enough, because anyone can type an address. Reply once to their signup from the CSG Gmail account and ask if they want course updates again. If they say yes, take them off the record, set their Contact (if there is one) back to subscribed, and keep the date of their reply with the signup. If they don't answer, leave them off.

### 1. Unsubscribe from course updates

Use this when someone asks in writing to stop course updates. If they clicked the link in an email, Resend has already marked them **Unsubscribed** from all Broadcasts; leave that as it is and do step 2.

1. Find the Contact in Resend. If it exists, follow the other-Segments rule: set it to **Unsubscribed**, or take it out of the course-interest Segment.
2. Add the address and date to the do-not-email record.

**Check:** the Contact is **Unsubscribed**, out of the course-interest Segment, or was never there, and the address is on the record.

### 2. Delete a course-interest signup

Use this when someone asks us to delete their course signup, and for QA tests.

1. **Netlify:** delete every `focused-courses-interest` submission from that address, including in **Spam**.
2. **Gmail:** search `in:anywhere "focused-courses-interest" "<email>"` and delete each matching notification.
3. **Resend:** if there's a Contact, follow the other-Segments rule: delete it, or take it out of the course-interest Segment.
4. **Local exports:** remove the row.
5. **Do-not-email record:** add a real person's address and request date. Don't add QA tests.

**Check:** no matches are left in the `focused-courses-interest` form, its **Spam** list, the Gmail search or local exports. The Contact is gone, or it's only in its other Segments.

### 3. Delete everything from our website forms and email

Use this only when someone asks us to delete everything we hold about them. First confirm the request came from that address.

1. **Netlify:** delete every submission from that address in all four forms, including **Spam**.
2. **Gmail:** search `in:anywhere "<email>"` and delete this person's messages one at a time. If a message is also about someone else, ask the list owner before deleting it, and tell the person what we kept and why.
3. **Resend Contact:** delete it, even if it's in other Segments.
4. **Emails already sent:** Resend keeps them for up to 30 days on its standard plans, and there's no button to delete one. If we've sent this person anything in that time, email Resend from the account's address, say it's an erasure request, and include the email IDs from the **Emails** page ([Resend's steps](https://resend.com/security/gdpr)).
5. **Local exports:** remove the rows.
6. **Do-not-email record:** add the address and date, unless they asked us not to keep even that.

This covers the website forms and the school inbox. If the person is also a student, send the request to the list owner, because student records live in CSG Learn.

**Check:** no matches in any form, **Spam**, Resend **Contacts** or local exports, and nothing in Gmail except a message the list owner decided to keep.

### 4. Review the list every 90 days

Work through **signups, not addresses**: someone with an old signup may also have a newer one we still need.

1. Group all `focused-courses-interest` signups by address.
2. Mark a signup for deletion if it's a QA test, an older copy of a newer signup from the same person, from someone who unsubscribed (once they're on the do-not-email record), or only for courses that opened more than 90 days ago.
3. Delete each marked submission in Netlify, then the Gmail notification with the same date and time. Leave the signups you're keeping.
4. Delete a Contact only if none of that person's signups are left, and follow the other-Segments rule.
5. Delete old local exports. Keep real entries on the do-not-email record.

**Check:** every marked signup is gone, every signup you kept is still in Netlify, and every kept person who was in Resend is still there. Write down the date of the review.

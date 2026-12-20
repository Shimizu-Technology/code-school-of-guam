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

Netlify Forms stores each signup as a dated submission and sends a notification copy to the CSG Gmail inbox (`codeschoolofguam@gmail.com`). Course interest emails are sent with Resend from a Code School of Guam address, with an unsubscribe link in every email and replies routed to `codeschoolofguam@gmail.com`.

Before public collection, assign one CSG staff owner for the list. Before sending updates, group submissions by trimmed, lowercased email and use the newest valid consent record and course selections for each address. Keep the dated consent with that record. Exclude unsubscribed addresses and QA records from every send, and record new unsubscribe requests before preparing the next send. Never import older submissions unless their recorded consent covers these course updates.

### Finding and removing a person everywhere

When someone asks to be deleted (or when cleaning up a test signup or expired records during the 90-day review), search for their trimmed, lowercased email address and remove it from all three places:

1. **Netlify Forms:** Open the site in Netlify -> **Forms** -> `focused-courses-interest` (and check `next-cohort-interest`, `python-fundamentals-interest`, and `partner-inquiry` if they submitted another form). Search for the email address, open every matching submission (including any under **Spam**), and delete each one. Confirm a fresh search returns no matches.
2. **CSG Gmail notification inbox (`codeschoolofguam@gmail.com`):** Search `in:anywhere <email>` to find every Netlify form notification copy and any related thread. Delete those messages and empty them from **Trash** so no copy remains. Confirm `in:anywhere <email>` returns no matches.
3. **Resend list:** Open Resend -> **Audiences** (Contacts) and search for the email address. If the person asked for full deletion, delete the contact from the CSG interest audience (and remove them from any local export or working CSV). If the person asked only to unsubscribe rather than be deleted, mark them unsubscribed / keep only the address needed on the suppression list so they are skipped on future sends. Confirm a fresh search in Resend shows the expected state (gone for deletion, or unsubscribed for opt-out).

### 90-day retention review

Review the interest list every 90 days (including 90 days after the final planned course opening on April 10, 2027) and remove addresses and campaign records we no longer need using the three-place removal checklist above. Rehearse this workflow and confirm the owner before the first public signup.

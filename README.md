# CA Inter Study Planner

A personal study planner for the ICAI CA Intermediate exam (May 2027 attempt, both groups): weekly timetable, date-wise plan, syllabus grid, dartboard targets, chapter MCQ sessions, written tests with answer-paper marking, a tutor chat, flashcards and a pixel cat.

## Hosting on Vercel

1. Import this repository in Vercel. No build step is needed: `index.html` is the app and `api/ask.js` is the server route.
2. In Project Settings, Environment Variables, add:
   - `ANTHROPIC_API_KEY`: your Claude API key. Required for the tutor, question writing and answer marking. Usage is billed to this key.
   - `APP_CODE` (recommended): any passphrase. The app then asks for it once in Settings, so strangers who find the URL cannot spend your API credit.
   - `TUTOR_MODEL` (optional): defaults to `claude-opus-5-5`.
3. Redeploy.

Without the API key the planner, syllabus, dartboard, timer, flashcards and test log still work; the tutor, question bank builder and answer marking stay switched off.

## Where data lives

On your own host everything is saved in the browser on the device she uses (plan, progress, question bank, uploaded material). There is no account or cross-device sync yet. Use Settings, "Copy a backup" now and then.

## Content notes

- Chapter names follow ICAI's study material pages for the May 2027 attempt (read 13 December 2026).
- Questions, summaries and marking are written by AI and are not reviewed by a chartered accountant. The app says so wherever they appear.
- This project is not affiliated with ICAI. It contains no ICAI question papers or study material.

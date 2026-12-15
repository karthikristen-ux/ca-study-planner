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

## Mentor (Kristen) and student

There is no server database. Plans and notes travel as links and as one file in this repo.

**Invite.** In Settings, Your mentor, the student types the mentor's name and taps Invite your mentor. The mentor gets a WhatsApp message with a link (`#inv=...`) that carries her name, exam date and progress. Opening it shows "<name> invited you to be a mentor" with Mentor already chosen; after making a mentor password, the Mentor inbox shows a Your student card. The mentor's name replaces "Kristen" across the app.

**Daily portions.** She types the day's portions in Plan, Make my own plan, Ask to plan it, one paper per line (for example `Acc - foreign exchange, AS 19`, `Law - ch 6 charges, ch 2`, `Audit - revise ch 6` then `Start reading ch 7`), sets the start and end time, and presses Send. On the Mentor page, Plan this turns each line into a block for that paper with the matching chapter subsections attached (by AS number, chapter number or chapter or topic name), splits the time by size and puts lunch near the middle. Adjust it, add questions, then publish.

**Student to mentor.** Her remarks, subsection changes, "Ask Kristen" requests and shared files collect on her device. "Send to Kristen" turns them into a short readable message with a link (`#tok=...`). She sends it on WhatsApp; Kristen taps the link (or pastes it on the Mentor page) and it lands in his inbox.

**Sign-in.** The app opens on a sign-in screen: choose Student or Mentor and enter the username and password (the first time, make them; someone who already had a password chooses a username once). Someone who already used the app sees an Update screen listing what is new, then makes a password; nothing they did is lost. Passwords are stored as hashes in that browser only, so each device has its own; they lock the app on that device and are not accounts. "Forgot username or password?" resets them and keeps the data. Settings, Account shows the username and has Change username or password, and Sign out.

**Mentor to student.** On the Mentor page Kristen plans a day: blocks and times, topics, a message, MCQs and written questions (typed or from the question bank), and PDF links. Then either:

1. **Make a link for her** (`#in=...`): she taps it once and the plan appears on Today. Works from anywhere.
2. **Publish to the site**: run the mentor server on his computer, in a clone of this repo:

   ```
   node tools/mentor-server.mjs
   ```

   Open http://localhost:5050/#mentor, plan, then "Save to the website" and "Push live". The server writes `mentor/feed.json`, saves uploaded PDFs in `mentor/files/`, and runs `git add mentor`, `git commit` and `git push` with his own git login. The live app reads `mentor/feed.json` every time it opens, so she sees the plan without a link. It listens on 127.0.0.1 only.

Anything in `mentor/` is public while this repo is public.

**Plan file format** (`mentor/feed.json`): `{"v":1,"from":"Kristen","goals":[{"title","by"}],"days":{"YYYY-MM-DD":{"msg","start","slots":[{"s","e","k","p","tids","title","note"}],"mcq":[{"p","q","options","answer","why"}],"wr":[{"p","q","a","marks"}],"files":[{"name","url"}]}}}`. `k` is one of study, prac, test, brk, warm, rev, bb, pyq, rtp, mtp, wrap, other. `tids` are subsection ids from `content/topics.json` (`chapterId~slug`).

## Default plan

The app builds a plan from today to the exam (140 days if no exam date is set) in four phases: first study with book-back questions (60%), Revision 1 with RTP and MTP (20%), Revision 2 with one full mock paper a day (14%), and Revision 3. Each weekday has three papers in three study blocks between 6:30 am and 6 pm; papers with more to cover (Tax) come up more often. Sundays are review days. Today shows Kristen's plan, the default plan or her own, and she picks which one to follow each day.

`content/topics.json` (the subsection index the plan uses) is built from `content/` by `node tools/build-topics.cjs`. Run it again after editing chapter notes.

## Papers

The Papers page links to ICAI's own PDFs of past exam papers (May 2024 onwards, the current syllabus), RTPs and MTPs. Nothing from ICAI is copied into this repo. She can save a PDF into the browser for offline use.

## Where data lives

On your own host everything is saved in the browser on the device she uses (plan, progress, question bank, uploaded material). There is no account or cross-device sync yet; plans from Kristen come through links or `mentor/feed.json`. Use Settings, "Copy a backup" now and then.

## Content notes

- Chapter names follow ICAI's study material pages for the May 2027 attempt (read 13 December 2026).
- Questions, summaries and marking are written by AI and are not reviewed by a chartered accountant. The app says so wherever they appear.
- This project is not affiliated with ICAI. It contains no ICAI question papers or study material.

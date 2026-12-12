# HanYu Master

A Vietnamese-language Chinese learning application for Simplified Chinese, from beginner level through the traditional HSK 1–4 curriculum. Sample curriculum is clearly labeled and does not claim to be a complete or licensed HSK course.

## Requirements

- Node.js 22.12 or newer in the Node 22 line.
- Docker Desktop with Docker Compose.
- npm.

## Local setup

```powershell
npm install
npm run setup:env
docker compose up -d --wait
npm run db:deploy
npm run db:seed
npm run dev
```

Open `http://localhost:3000`. The setup script creates a local `.env` with random credentials and refuses to overwrite an existing file. Keep `.env` private; `.env.example` contains placeholders only.

Use `npm run db:deploy` to apply committed migrations to a fresh database. When the Prisma schema changes, create a new forward migration with `npm run db:migrate -- --name <short-name>`. The sample seed is idempotent and does not overwrite existing content.

The sample vocabulary review uses SM-2 with self-ratings: Học lại = 1, Khó = 3, Nhớ = 4, Dễ = 5. A failed review returns in one day; successful initial intervals are one and six days, then the prior interval is multiplied by the ease factor. Scheduling and history are stored per learner.

The learning dashboard links to sample HSK 1 grammar, a short reading exercise and listening practice. Grammar explains three structures and checks exercises; listening uses the device's Chinese speech synthesis and lets learners enter characters or reveal an answer after a wrong attempt. Grammar and listening results are not saved. Reading includes optional Pinyin and translation, word lookup and review-list actions; answers and completion are saved to the learner's account. These are small original samples, not a complete HSK curriculum. Audio depends on a Chinese voice installed on the device.

The sample curriculum includes 34 vocabulary entries and seven beginner HSK 1 lessons. Run `npm run db:seed` after updating to add new sample entries without overwriting existing content. Learners can also review unresolved lesson quiz mistakes and practice ordering or translating short sentences. Writing exercises match prepared sample answers, do not assess handwriting or accept every possible translation, and do not save exercise results. Listening includes three short sample sentences.

The sample exam is an original practice exercise, not an official HSK exam. It scores the percentage of correct answers, saves selections as they are made, and enforces the deadline on the server. An expired attempt is finalized while its page is open or when the learner returns; no background expiry worker is configured.

The AI tutor is optional. To enable it, set `OPENAI_API_KEY` and `OPENAI_MODEL` in your local `.env` and restart the app. The chosen model must support the Responses API and be available to your OpenAI account; use incurs provider charges. The app sends the learner's message, recent conversation, level, goal and up to 20 words in their review list to OpenAI. Initial limits are two requests per minute and ten per UTC day per user, twenty requests per UTC day for the installation, a 512-token output limit per request, and conservative daily token reservation budgets. Provider-reported token usage is stored when available. These local safeguards are not a substitute for provider-side spending limits or a production security review.

Without both settings the AI interface reports that it is unavailable. Automated tests use a test provider and do not call OpenAI; a live provider connection has not yet been verified.

Speaking practice uses the browser's optional speech recognition after the learner clicks to start. Some browsers send audio to their recognition service; HanYu Master stores only the recognized text when the learner chooses to save it, never the audio recording. The result compares recognized characters and does not measure pronunciation or tones.

In Cài đặt → Dữ liệu cá nhân, learners can export their own data as JSON, change their password, or delete their account and associated learning data after confirming their password. Five incorrect password confirmations temporarily lock these sensitive actions for 15 minutes. Changing the password invalidates all existing sessions; deleting the account also invalidates its sessions.

New passwords must have at least 12 characters and fit within 72 UTF-8 bytes, the bcrypt input limit. Existing accounts can still sign in with their previous password and are prompted to change it. For a legacy password longer than 72 bytes, bcrypt continues to ignore the excess bytes until it is changed, so changing it is recommended. Sign-in is limited to five failed attempts per email per 15 minutes and registration to three attempts per email per 15 minutes. Throttle identifiers are keyed hashes, and records unused for seven days are cleaned up gradually. These per-email limits can be abused to lock out a user and do not stop distributed attacks; production needs additional infrastructure-wide protections, a security review, email verification and password recovery.

## Checks

```powershell
npm run lint
npm run typecheck
npm run test
npx playwright install chromium
npm run test:e2e
npm run build
```

Browser tests start their own server on port 3100 with AI disabled and use an isolated Next.js build directory; an existing development server can continue running on port 3000.

## Repository workflow

Read [Contributing](CONTRIBUTING.md) and [repository workflow](docs/engineering/repository-workflow.md) for branch, commit, review, CI, and deployment rules. The repository was public when last checked; the hosting provider remains to be selected.

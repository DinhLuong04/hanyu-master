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

The sample exam is an original practice exercise, not an official HSK exam. It scores the percentage of correct answers, saves selections as they are made, and enforces the deadline on the server. An expired attempt is finalized while its page is open or when the learner returns; no background expiry worker is configured.

The AI tutor is optional. To enable it, set `OPENAI_API_KEY` and `OPENAI_MODEL` in your local `.env` and restart the app. The chosen model must support the Responses API and be available to your OpenAI account; use incurs provider charges. The app sends the learner's message, recent conversation, level, goal and up to 20 words in their review list to OpenAI. Initial limits are two requests per minute and ten per UTC day per user, twenty requests per UTC day for the installation, a 512-token output limit per request, and conservative daily token reservation budgets. Provider-reported token usage is stored when available. These local safeguards are not a substitute for provider-side spending limits or a production security review.

Without both settings the AI interface reports that it is unavailable. Automated tests use a test provider and do not call OpenAI; a live provider connection has not yet been verified.

Speaking practice uses the browser's optional speech recognition after the learner clicks to start. Some browsers send audio to their recognition service; HanYu Master stores only the recognized text when the learner chooses to save it, never the audio recording. The result compares recognized characters and does not measure pronunciation or tones.

In Cài đặt → Dữ liệu cá nhân, learners can export their own data as JSON or delete their account and associated learning data after confirming their password. Five incorrect deletion-password attempts lock that action for 15 minutes. Existing JWT sessions are checked against the user record and stop authorizing access after deletion.

## Checks

```powershell
npm run lint
npm run typecheck
npm run test
npx playwright install chromium
npm run test:e2e
npm run build
```

## Repository workflow

Read [Contributing](CONTRIBUTING.md) and [repository workflow](docs/engineering/repository-workflow.md) for branch, commit, review, CI, and deployment rules. Repository visibility has not yet been verified, and the hosting provider remains to be selected.

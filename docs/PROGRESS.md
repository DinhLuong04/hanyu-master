# HanYu Master progress

## Baseline

- New isolated app directory created inside the NexaCommerce workspace; no existing app files were moved or overwritten.
- Requirements source: [master prompt](requirements/master-prompt.md).
- Status: Phase 1 foundation in progress; Phase 2 core learning has started.

## Phase tracking

| Phase | Status | Evidence |
|---|---|---|
| 0 — Planning | Complete | Product requirements, architecture, database outline, and phased roadmap are documented. |
| 1 — Foundation | In progress | Next.js/TypeScript/Tailwind/shadcn scaffold, Auth.js registration/login, PostgreSQL/Prisma, local Compose/env setup, responsive shell, local skills, and CI workflow are present. Browser registration and automatic sign-in were exercised locally. Password recovery, email verification and production hardening remain open. |
| 2 — Core learning | In progress | Onboarding persists learner profile. The dashboard reads a learner's active lesson, completed lessons, words in review and due cards from PostgreSQL. A labeled sample curriculum, three searchable sample words, favorites, one four-step sample lesson and three searchable sample grammar explanations with exercises are available. Full HSK roadmap, complete vocabulary/grammar modules, broader lesson types, placement test, and personalized learning path remain open. |
| 3 — Practice | In progress | Learners can add sample words to flashcard review, flip a card, and save a self-rating with a persistent SM-2 schedule and review history. Wrong lesson quiz answers are recorded in a private notebook and marked corrected after a successful retry. One sample reading offers Pinyin, translation, speech, word lookup, review-list actions and a comprehension question; its progress is saved. Other flashcard directions, dedicated mistake-review sessions, more reading and writing remain open. |
| 4 — Audio | In progress | Sample vocabulary has browser speech synthesis and adjustable speed. Listening practice lets the learner hear and type a sample word; grammar and listening attempts are not saved. Speaking practice uses browser speech recognition after the learner starts it and optionally saves recognized text; matching compares characters only. Recorded audio, listening history and phonetic pronunciation assessment remain open. Real microphone and audible output have not been verified. |
| 5 — AI tutor | In progress | Optional server-side OpenAI Responses provider streams replies, persists user-scoped conversation history and usage, and limits requests and estimated daily token reservations. Without a key and model it is disabled. Exercise generation, structured output and live provider verification remain open. |
| 6 — Assessment | In progress | A three-question practice exam supports timed attempts, per-answer persistence, resume, server scoring and results history. It is a sample rather than an official HSK exam. Full HSK exam structures, section analysis, analytics and gamification remain open. |
| 7 — Administration | Not started | — |
| 8 — Production readiness | In progress | Learners can export their own data, change passwords and delete accounts. Password changes and deletion invalidate existing sessions. Per-email sign-in and registration limits are implemented; broader abuse prevention, security audit, performance, accessibility, responsive coverage and deployment readiness remain open. |

## Decisions and limits

- Separate project path: `hanyu-master/`, inferred to preserve the existing NexaCommerce project.
- UI language: Vietnamese. Learning language: Simplified Chinese.
- HSK levels and thresholds follow the traditional 1–4 system named in the prompt.
- External AI credentials, email delivery, production hosting, and paid services are not configured. The AI tutor requires a model and API key; no real provider request has been made.
- Curriculum is sample content only; no complete HSK dataset or license is included.
- Email verification, password recovery, and infrastructure-wide production rate limiting are not implemented. Per-email throttling alone does not prevent distributed abuse and can be used to lock out a known account.
- Existing accounts retain legacy password compatibility and see a prompt to change it. Bcrypt ignores bytes beyond the first 72 for legacy passwords until they are changed; new passwords are limited to 72 UTF-8 bytes. The change-password flow invalidates previous sessions.
- Known follow-up: a new password matching the first 72 bytes of a longer legacy password is bcrypt-equivalent and is currently accepted as changed; choose a substantially different password. The installation-wide AI budget currently derives from user-owned request records and may decrease when an account is deleted; the optional AI provider is not configured locally, and this budget must be fixed before relying on it for paid usage.
- Local `.env` is ignored and contains randomly generated local credentials; never print, commit, or copy it.
- `origin` points to `https://github.com/DinhLuong04/hanyu-master`; the repository was observed as public on 12 December 2026. `.env` and generated Prisma output are ignored. `main` was observed without branch protection.
- GitHub MCP authenticated as the repository owner. PRs #1–#11 passed GitHub CI and were merged. Branch protection remains unconfigured.
- Exam expiry is enforced on server writes; the browser requests automatic submission at the deadline. If the learner is offline, finalization occurs when the learner returns or another attempt operation is made; no background expiry worker exists yet.

## Latest verification evidence

| Check | Result |
|---|---|
| `docker compose up -d --wait` | PASS — PostgreSQL 17.11 container became healthy. |
| `npm run db:migrate -- --name reading_progress` | PASS — forward migration applied to local PostgreSQL. |
| `npm run db:seed` | PASS twice — labeled sample curriculum loaded without overwriting existing records. |
| `npm run build` | PASS — production build completed with roadmap and lesson routes. |
| `npm run typecheck` | PASS — `tsc --noEmit`. |
| `npm run lint` | PASS — ESLint. |
| `npm run test` | PASS — 15 files, 39 tests, including reading persistence and grammar/listening checks. |
| `npm run test:e2e` | PASS — 4/4 including mobile reading, grammar and listening flows. Audio playback was simulated; no audible output was verified. |
| Microphone and audio playback | NOT VERIFIED on real devices; browser support and voices vary. |
| GitHub Actions workflow | PRs #1–#11 passed and were merged; CI for the learning changes is pending its pull request. |
| CI workflow YAML and token scope | PASS — parsed with the installed YAML parser; `verify` job exists and repository token is read-only. |

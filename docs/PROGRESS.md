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
| 2 — Core learning | In progress | Onboarding persists learner profile. The dashboard reads active lessons and review counts. The labeled curriculum contains 34 sample vocabulary entries, seven HSK 1 lessons with saved progress and three searchable grammar explanations with exercises. Full HSK roadmap and curriculum, broader lesson types, placement test and personalized path remain open. |
| 3 — Practice | In progress | Flashcards use a persistent SM-2 schedule. A private notebook records wrong lesson quiz answers and supports a review session that preserves mistake counts. One sample reading offers Pinyin, translation, speech, lookup and a saved comprehension question. Three sentence-writing exercises compare against prepared examples without saving results or assessing handwriting. More reading, flashcard directions and stroke practice remain open. |
| 4 — Audio | In progress | Browser speech synthesis supports word and three sentence listening examples; grammar, writing and listening attempts are not saved. Speaking practice optionally saves recognized text and compares characters only. Recorded audio, listening history and phonetic pronunciation assessment remain open. Real microphone and audible output have not been verified. |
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
- GitHub MCP authenticated as the repository owner. PRs #1–#12 passed GitHub CI and were merged. Branch protection remains unconfigured.
- Exam expiry is enforced on server writes; the browser requests automatic submission at the deadline. If the learner is offline, finalization occurs when the learner returns or another attempt operation is made; no background expiry worker exists yet.

## Latest verification evidence

| Check | Result |
|---|---|
| `docker compose up -d --wait` | PASS — PostgreSQL 17.11 container became healthy. |
| `npm run db:migrate -- --name reading_progress` | PASS — forward migration applied to local PostgreSQL. |
| `npm run db:seed` | PASS twice — expanded sample curriculum loaded without overwriting existing records. |
| `npm run build` | PASS — production build completed with roadmap and lesson routes. |
| `npm run typecheck` | PASS — `tsc --noEmit`. |
| `npm run lint` | PASS — ESLint. |
| `npm run test` | PASS — 20 files, 49 tests, including curriculum validation, mistake review and writing/listening checks. |
| `npm run test:e2e` | PASS — 6/6, including expanded curriculum, mistake review, sentence listening and writing on mobile viewport. Audio playback was simulated. An earlier concurrent run timed out; rerun with one worker passed. |
| Microphone and audio playback | NOT VERIFIED on real devices; browser support and voices vary. |
| GitHub Actions workflow | PRs #1–#12 passed and were merged; CI for the current learning changes is pending its pull request. |
| CI workflow YAML and token scope | PASS — parsed with the installed YAML parser; `verify` job exists and repository token is read-only. |

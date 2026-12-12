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
| 2 — Core learning | In progress | Onboarding persists learner profile. A labeled sample curriculum, three searchable sample words, favorites, and one four-step sample lesson are stored in PostgreSQL. Learners can resume, answer a server-scored question, and complete the lesson. Full HSK roadmap, complete vocabulary/grammar modules, broader lesson types, placement test, and personalized learning path remain open. |
| 3 — Practice | In progress | Learners can add sample words to flashcard review, flip a card, and save a self-rating with a persistent SM-2 schedule and review history. Wrong lesson quiz answers are recorded in a private notebook and marked corrected after a successful retry. Other flashcard directions, dedicated mistake-review sessions, reading and writing remain open. |
| 4 — Audio | In progress | Sample vocabulary steps can use a compatible browser's Mandarin speech synthesis at 0.75×, 1× or 1.25×, with a message when a suitable voice is unavailable. Listening exercises, speech recognition, recording, and pronunciation assessment remain open. |
| 5 — AI tutor | Not started | — |
| 6 — Assessment | Not started | — |
| 7 — Administration | Not started | — |
| 8 — Production readiness | Not started | — |

## Decisions and limits

- Separate project path: `hanyu-master/`, inferred to preserve the existing NexaCommerce project.
- UI language: Vietnamese. Learning language: Simplified Chinese.
- HSK levels and thresholds follow the traditional 1–4 system named in the prompt.
- External AI credentials, email delivery, production hosting, and paid services are not configured.
- Curriculum is sample content only; no complete HSK dataset or license is included.
- Email verification, password recovery, and production rate limiting are not implemented yet.
- Local `.env` is ignored and contains randomly generated local credentials; never print, commit, or copy it.
- `origin` points to `https://github.com/DinhLuong04/hanyu-master`; the repository was observed as public on 12 December 2026. `.env` and generated Prisma output are ignored. `main` was observed without branch protection.
- GitHub MCP authenticated as the repository owner. PRs #1–#4 passed GitHub CI and were merged. Branch protection remains unconfigured.

## Latest verification evidence

| Check | Result |
|---|---|
| `docker compose up -d --wait` | PASS — PostgreSQL 17.11 container became healthy. |
| `npm run db:migrate -- --name mistake_notebook` | PASS — forward migration applied to local PostgreSQL. |
| `npm run db:seed` | PASS twice — labeled sample curriculum loaded without overwriting existing records. |
| `npm run build` | PASS — production build completed with roadmap and lesson routes. |
| `npm run typecheck` | PASS — `tsc --noEmit`. |
| `npm run lint` | PASS — ESLint. |
| `npm run test` | PASS — 3 files, 10 tests, including Mandarin voice selection and SM-2 scheduling. |
| `npm run test:e2e` | PASS — 2/2: public home and mobile registration, onboarding, lesson reload, server scoring, repeated mistakes and correction, duplicate-step rejection, separate learner progress, unavailable-voice message, vocabulary favorites and review scheduling. Test users were generated for the run and cleaned up by exact email. |
| Audio playback | NOT VERIFIED audibly; actual voices and output depend on the browser and device. |
| GitHub Actions workflow | PRs #1–#4 passed and were merged; CI for the mistake notebook is pending its pull request. |
| CI workflow YAML and token scope | PASS — parsed with the installed YAML parser; `verify` job exists and repository token is read-only. |

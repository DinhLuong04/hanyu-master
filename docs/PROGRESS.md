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
| 2 — Core learning | In progress | Onboarding persists learner profile. A labeled sample curriculum and one four-step sample lesson are stored in PostgreSQL. Learners can resume, answer a server-scored question, and complete the lesson. Full HSK roadmap, vocabulary/grammar modules, broader lesson types, placement test, and personalized learning path remain open. |
| 3 — Practice | Not started | — |
| 4 — Audio | Not started | — |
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
- GitHub MCP authenticated as the repository owner. PR #1 passed GitHub CI and was merged. Branch protection remains unconfigured.

## Latest verification evidence

| Check | Result |
|---|---|
| `docker compose up -d --wait` | PASS — PostgreSQL 17.11 container became healthy. |
| `npm run db:migrate -- --name sample_lessons` | PASS — forward migration applied to local PostgreSQL. |
| `npm run db:seed` | PASS twice — labeled sample curriculum loaded without overwriting existing records. |
| `npm run build` | PASS — production build completed with roadmap and lesson routes. |
| `npm run typecheck` | PASS — `tsc --noEmit`. |
| `npm run lint` | PASS — ESLint. |
| `npm run test` | PASS — 1 file, 4 tests. |
| `npm run test:e2e` | PASS — 2/2: public home and mobile registration, onboarding, lesson reload, server scoring, duplicate-step rejection and separate learner progress. Test users were generated for the run and cleaned up by exact email. |
| GitHub Actions workflow | PR #1 passed; CI for the new lesson slice is pending its pull request. |
| CI workflow YAML and token scope | PASS — parsed with the installed YAML parser; `verify` job exists and repository token is read-only. |

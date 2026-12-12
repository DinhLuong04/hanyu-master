# HanYu Master progress

## Baseline

- New isolated app directory created inside the NexaCommerce workspace; no existing app files were moved or overwritten.
- Requirements source: [master prompt](requirements/master-prompt.md).
- Status: Phase 1 foundation complete locally; Phase 2 core learning in progress.

## Phase tracking

| Phase | Status | Evidence |
|---|---|---|
| 0 — Planning | Complete | Product requirements, architecture, database outline, and phased roadmap are documented. |
| 1 — Foundation | Complete locally | Next.js/TypeScript/Tailwind/shadcn scaffold, Auth.js registration/login, PostgreSQL/Prisma, local Compose/env setup, responsive shell, local skills, and CI workflow are present. Initial Prisma migration applied to local PostgreSQL. Build, typecheck, lint, 4 unit tests, and 1 public-home e2e test have passed; see evidence below. |
| 2 — Core learning | In progress | Onboarding persists learner profile and dashboard reads it. HSK roadmap, vocabulary, grammar, and resumable lesson engine remain to implement. |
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
- A separate local Git repository now exists on branch `main`; `.env` and generated Prisma output are ignored. The GitHub MCP plugin is listed but not installed, and no remote exists yet. Proposed remote: separate private `hanyu-master`, pending owner/visibility confirmation and the GitHub connection.

## Latest verification evidence

| Check | Result |
|---|---|
| `docker compose up -d --wait` | PASS — PostgreSQL 17.11 container became healthy. |
| `npm run db:migrate -- --name init` | PASS — initial forward migration created and applied to local PostgreSQL. |
| `npm run build` | PASS — optimized Next.js build completed; `/app` and `/app/onboarding` use partial prerendering for request-time session data. |
| `npm run typecheck` | PASS — `tsc --noEmit`. |
| `npm run lint` | PASS — ESLint. |
| `npm run test` | PASS — 1 file, 4 tests. |
| `npm run test:e2e` | PASS — public home test, 1/1 after allowing the configured `127.0.0.1` test origin; the blocked-origin warning is gone. |
| GitHub Actions workflow | Added locally; NOT VERIFIED on GitHub because the remote repository and GitHub MCP connection are not active. |
| CI workflow YAML and token scope | PASS — parsed with the installed YAML parser; `verify` job exists and repository token is read-only. |

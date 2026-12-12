# HanYu Master progress

## Baseline

- New isolated app directory created inside the NexaCommerce workspace; no existing app files were moved or overwritten.
- Requirements source: [master prompt](requirements/master-prompt.md).
- Status: Phase 1 foundation in progress; Phase 2 core learning has started.

## Phase tracking

| Phase | Status | Evidence |
|---|---|---|
| 0 — Planning | Complete | Product requirements, architecture, database outline, and phased roadmap are documented. |
| 1 — Foundation | In progress | Next.js/TypeScript/Tailwind/shadcn scaffold, Auth.js registration/login, PostgreSQL/Prisma, local Compose/env setup, responsive shell, local skills, and CI workflow are present. Initial Prisma migration applied to local PostgreSQL. Registration and login have not yet been verified end to end. |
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
- `origin` points to `https://github.com/DinhLuong04/hanyu-master`; commit `6641d9a` is on the remote `main`. Repository visibility has not been verified. `.env` and generated Prisma output are ignored.
- GitHub MCP is configured for `GITHUB_PAT_TOKEN` but authentication and tool access have not been verified. Remote branch protection and GitHub Actions status remain to be checked.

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
| GitHub Actions workflow | Pushed to GitHub; execution status NOT VERIFIED. |
| CI workflow YAML and token scope | PASS — parsed with the installed YAML parser; `verify` job exists and repository token is read-only. |

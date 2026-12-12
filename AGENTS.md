# HanYu Master — project instructions

## Scope

This directory is a separate Chinese learning application. Preserve the NexaCommerce project in the parent workspace. The product source is `docs/requirements/master-prompt.md`; the delivery snapshot is `docs/PROGRESS.md`.

- Product UI is Vietnamese; learning content uses Simplified Chinese, with Pinyin and Vietnamese meaning where useful.
- Build real, connected behavior. Do not represent mock data, placeholder providers, or unimplemented controls as working features.
- Preserve learner progress across reloads and validate user-owned data on the server.
- Use the requested Next.js App Router, TypeScript, PostgreSQL, Prisma, Auth.js and existing package conventions. Add only dependencies needed by the requested feature.
- Keep credentials in local environment files, never source, logs, fixtures, or documentation. Keep `.env*` files other than `.env.example` ignored.
- Use sample curriculum data only as clearly labeled sample content. Do not claim a complete or licensed HSK curriculum.
- Do not reset or erase database data as part of setup. Use forward migrations.
- Run lint, typecheck, tests and build when requested by the task; report only checks that actually ran.
- Do not commit, push, publish, deploy, or contact external services unless explicitly requested.
- Follow [CONTRIBUTING.md](CONTRIBUTING.md) and [repository workflow](docs/engineering/repository-workflow.md) for Git branches, commits, review, and delivery. The user has requested incremental commits and pushes for this project; do not publish anywhere until a GitHub connection and target repository are confirmed.

Read the relevant local skill from `.agents/skills/` and the product prompt before changing behavior. Update `docs/PROGRESS.md` with verified implementation evidence and remaining work; do not mark the product complete while requirements remain.

## Next.js project rules

<!-- BEGIN:nextjs-agent-rules -->

## This is NOT the Next.js you know

This version has breaking changes — APIs, conventions, and file structure may all differ from your training data. Read the relevant guide in `node_modules/next/dist/docs/` (resolved from this file's directory; in monorepos the `next` package may not be visible from the repo root) before writing any code. Heed deprecation notices.

This block is written and re-added by `next dev` — verify at `node_modules/next/dist/server/lib/generate-agent-files.js`. Removing it from a diff only re-creates the uncommitted change; committing it with your work keeps the tree clean.

<!-- END:nextjs-agent-rules -->

<!-- BEGIN:nextjs-agent-upgrade -->

## Next.js upgrade reminders

Upgrade reminders emitted by this project's installed Next.js CLI during `next dev` or `next build` are part of the `experimental.agentUpgrade` workflow. Follow these reminders' instructions while respecting user instructions declining upgrades.

<!-- END:nextjs-agent-upgrade -->

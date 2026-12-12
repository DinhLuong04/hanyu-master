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
npm run db:migrate -- --name init
npm run dev
```

Open `http://localhost:3000`. The setup script creates a local `.env` with random credentials and refuses to overwrite an existing file. Keep `.env` private; `.env.example` contains placeholders only.

When the Prisma schema changes, create a new forward migration with `npm run db:migrate -- --name <short-name>`. Use `npm run db:deploy` only to apply committed migrations in CI or a deployment environment.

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

# Contributing

HanYu Master uses short-lived branches and pull requests into `main`.

## Branches

- `feat/<short-name>` for product work.
- `fix/<short-name>` for bug fixes.
- `docs/<short-name>` for documentation.
- `chore/<short-name>` for tooling and maintenance.

Push a branch after each coherent, reviewable milestone. Do not force-push shared branches or commit directly to `main` once the GitHub ruleset is enabled.

## Commits

Use Conventional Commit messages in the form `type(scope): summary`:

- `feat(lessons): save lesson progress`
- `fix(auth): normalize registration email`
- `test(vocabulary): cover HSK filtering`
- `docs(workflow): explain local setup`
- `chore(ci): add pull request checks`

Keep commits focused and buildable. Do not use secret values, personal data, generated build output, or unrelated formatting changes in commits.

## Pull requests and checks

Open a pull request for each milestone. Include the behavior changed, database migration notes, and the exact checks run. CI must pass lint, typecheck, unit tests, database migration, browser tests, and production build before merge. For a solo repository, require a pull request and passing checks; add one required human approval when another maintainer is available.

## Database and environment

- Commit forward-only Prisma migrations. Use `prisma migrate dev` locally and `prisma migrate deploy` in CI/deployment.
- Never commit `.env`; use `.env.example` with placeholders.
- Do not reset or seed a shared or production database as part of a deployment.

## Release and deployment

Use preview deployments for pull requests, a staging environment after merge to `main`, and a deliberate production promotion after smoke checks. Keep staging and production databases separate. Apply migrations before serving the new application version, take a recoverable backup for production migrations, and document rollback steps. Hosting and managed PostgreSQL providers are not selected yet; deployment workflows must wait for that decision.

# Repository and delivery workflow

## Repository shape

Keep HanYu Master in its own GitHub repository, separate from the NexaCommerce workspace. Proposed repository name: `hanyu-master`; start private while authentication and product content are being built. The repository owner and final visibility still need to be confirmed in the GitHub connection flow.

## Branch and commit policy

See [Contributing](../../CONTRIBUTING.md) for branch names and Conventional Commit format. Work on `feat/*`, `fix/*`, `docs/*`, or `chore/*`; push each coherent milestone to that branch and merge only through a pull request to `main`.

## GitHub ruleset

After the remote exists, configure the default branch as `main` and protect it with a ruleset:

1. Require a pull request before merging.
2. Require the `CI / verify` check to pass.
3. Block force pushes and branch deletion.
4. Require one approval when a second maintainer is available. For a solo owner, keep required approvals at zero so the owner can merge after CI passes.
5. Dismiss stale approvals when new commits change the reviewed code.

These are remote settings and cannot be enforced by the local repository alone.

## CI and deployment gates

Pull requests and pushes to `main` run lint, typecheck, unit tests, migration deployment against an ephemeral PostgreSQL service, Playwright browser checks, and a production build. CI has read-only repository permissions and uses test-only database credentials.

Deployment is staged:

1. Pull requests may use isolated preview deployments; they must not write to staging or production data.
2. Merging to `main` is the release candidate for staging. Apply migrations with `prisma migrate deploy`, then run smoke checks against a separate staging database.
3. Promote to production deliberately after review. Back up production data before migrations and have a documented rollback path.

The hosting provider and managed PostgreSQL provider have not been chosen. Add provider-specific deployment configuration only after that decision; do not store deployment credentials in the repository.

## Summary

<!-- What changes for the learner or operator? -->

## Evidence

- [ ] `npm run lint`
- [ ] `npm run typecheck`
- [ ] `npm run test`
- [ ] `npm run test:e2e` (when the change affects a browser flow)
- [ ] `npm run build`

## Data and security

- [ ] Prisma migration included when schema changed; migration is forward-only.
- [ ] User-owned reads and writes are scoped to the authenticated user.
- [ ] No secrets, real personal data, or unlicensed curriculum content added.

## UI

- [ ] Loading, empty, error, and success states handled where relevant.
- [ ] Mobile layout checked when the change affects a screen.
- [ ] Screenshot or short description included for visible changes.

## Deployment notes

<!-- Migration order, environment variables, or rollback notes. -->

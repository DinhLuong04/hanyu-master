---
name: implement-feature
description: Implement an agreed HanYu Master full-stack learning feature using the existing Next.js, Prisma, and PostgreSQL architecture.
---

# Implement feature

Use for a specific learning, account, practice, analytics, or admin capability. Read the relevant product criteria, current source, schema, and API contract before editing.

- Keep server-side business rules in server modules/route handlers and validate inputs with the project's chosen schema validator. Never expose Prisma or secrets to client components.
- Persist learner-owned progress with explicit ownership checks and stable identifiers. Use transactions for multi-record progress or scoring changes that must be atomic.
- Keep expected answers server-side until the learner submits. Score objective exercises deterministically; never invent AI, pronunciation, or handwriting scores.
- Distinguish sample curriculum from complete/licensed content. Do not hardcode learner analytics or reset review schedules on reload.
- Add focused tests for the behavior when requested, and run the relevant checks. Report actual command results and remaining gaps.
- Update `docs/PROGRESS.md` only with evidence from this implementation; leave external actions and deployment out unless authorized.

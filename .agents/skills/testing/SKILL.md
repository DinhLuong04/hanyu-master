---
name: testing
description: Verify HanYu Master setup and learning behavior with evidence from checks actually run.
---

# Testing

Use when verification is requested or needed to establish a change's acceptance criteria. Read the test scripts and current product criteria first.

- Keep unit tests focused on deterministic rules such as review scheduling, lesson progression, streaks, and scoring.
- Use PostgreSQL-backed integration checks for Prisma persistence and ownership where the environment supports them; do not treat SQLite or mocks as equivalent.
- Use browser checks for critical learner flows and responsive behavior when available. Separate visual/accessibility limits from automated results.
- Use isolated test data. Never reset a user database or use real credentials.
- Classify each check PASS, FAIL, or NOT VERIFIED with command, working directory, exit result, and reason. Historical runs are not current evidence.

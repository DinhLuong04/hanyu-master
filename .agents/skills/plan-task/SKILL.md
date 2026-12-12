---
name: plan-task
description: Turn an agreed HanYu Master feature into a reviewable implementation slice with acceptance checks and dependencies.
---

# Plan task

Use for a defined implementation request. If important product behavior is unclear, use `analyze-requirements` first for the dependent part.

1. Read the product prompt, current source, local `AGENTS.md`, and relevant API/schema/UI docs.
2. Define outcome, in-scope behavior, explicit exclusions, acceptance criteria, and user-data implications.
3. Split work by vertical outcome: UI, server validation, service/data access, migration/seed, and focused verification. Avoid empty architecture layers or unrelated setup.
4. Identify provider credentials, external services, data migrations, or decisions that block a slice. Prefer local, reversible work while blocked.
5. Record commands as planned until actually run. A plan does not count as implementation evidence.

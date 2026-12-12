---
name: code-review
description: Review HanYu Master changes for learner-data isolation, scoring correctness, security, accessibility, and regressions without editing.
---

# Code review

Default to read-only. Inspect the actual diff or snapshot, callers, data flow, and tests before reporting.

- Trace learner input through validation, authorization, persistence, and response. Check user ownership on every private record path.
- Check answer disclosure, duplicate progress/XP submission, review scheduling persistence, migration safety, and secret handling where relevant.
- For UI, check keyboard operation, labels, focus, responsive overflow, and error recovery in the changed flow.
- Report only actionable findings with severity, trigger, consequence, and current file/line evidence. Distinguish confirmed bugs from questions and unverified areas.
- Do not edit, approve, commit, publish, or deploy as part of review.

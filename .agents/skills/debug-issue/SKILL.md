---
name: debug-issue
description: Reproduce and diagnose a HanYu Master defect before proposing or applying a scoped fix.
---

# Debug issue

Use when the cause of a failure or incorrect learner behavior is not known.

1. Capture expected and actual behavior, repro steps, environment, and current source state.
2. Inspect the smallest relevant route/component/service/schema/test path. Separate facts from hypotheses.
3. Reproduce with isolated sample data; do not print environment secrets, tokens, or learner PII.
4. Change one factor per experiment and record evidence. Distinguish application, test, dependency, and environment failures.
5. Fix only within the authorized scope; preserve learner data and add a regression check when requested. Do not call a diagnosis a verified fix.

---
name: analyze-requirements
description: Analyze HanYu Master learning flows, content rules, acceptance criteria, and product changes before implementation.
---

# Analyze requirements

Use when a request changes learning behavior, content, roles, data handling, or acceptance criteria. Read `../docs/requirements/master-prompt.md` and the relevant architecture/API/data docs first.

1. Identify learner or administrator, goal, entry point, successful flow, failure states, and persisted outcome.
2. Separate explicit requirements, implementation assumptions, and unresolved decisions. Do not infer HSK exam policy, curriculum licensing, AI-provider behavior, or speech scoring from UI ideas.
3. State measurable acceptance criteria and affected routes, services, models, and tests. Preserve the requested language split: Vietnamese UI and Simplified Chinese learning material.
4. Surface decisions that materially affect authentication, learner data, scoring, provider cost, or schema before dependent implementation. Continue independent work.
5. Keep analysis in the requested deliverable; do not rewrite the source prompt as if a proposal were approved.

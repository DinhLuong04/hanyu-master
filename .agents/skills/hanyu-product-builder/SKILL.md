---
name: hanyu-product-builder
description: Build HanYu Master from the product prompt through working, reviewable learning flows; use when asked to vibe-code or continue the product end to end.
---

# HanYu product builder

Use for end-to-end HanYu Master implementation requests. The source of product scope is `docs/requirements/master-prompt.md`; current handoff is `docs/PROGRESS.md`.

- Continue implementation after planning when the requested behavior is clear. Build vertical, usable slices in the stated phase order and keep a runnable app as early as practical.
- Preserve the existing architecture within this separate project; do not modify its NexaCommerce parent. Prefer real persistence and working flows over broad static mock screens.
- Before a feature, identify its user-visible outcome, data ownership, success/error behavior, and acceptance check. Clarify only decisions that materially affect security, learner data, scoring, provider cost, or a destructive migration.
- Treat the initial learning material as labeled sample content. Do not claim full HSK coverage, official exam content, AI quality, or pronunciation accuracy without evidence.
- Use `implement-feature` and `implement-ui` for focused work, `testing` for requested checks, and `update-docs` for verified handoff. Do not stop at a plan when implementation is authorized.
- Keep `docs/PROGRESS.md` current at the end of a work session so later work can continue from evidence.

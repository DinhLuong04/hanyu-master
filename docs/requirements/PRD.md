# HanYu Master — product requirements

Status: User-requested product scope captured from [the master prompt](master-prompt.md). Implementation proceeds in phases; sample content is not a complete HSK curriculum.

## Product

HanYu Master helps Vietnamese speakers learn Simplified Chinese from beginner level through HSK 4. The learner is the primary user. An administrator may manage learning content after the core learning flows exist.

- Interface language: Vietnamese.
- Learning language: Simplified Chinese, with Pinyin and Vietnamese explanations where useful.
- Target: desktop and mobile; accessible, responsive Modern EdTech interface with light and dark modes.
- Traditional HSK cumulative vocabulary targets in this product: HSK 1: 150, HSK 2: 300, HSK 3: 600, HSK 4: 1,200. Store a curriculum version so later curricula can coexist.

## Requested scope

1. Foundation: account and profile, application shell, design tokens, PostgreSQL/Prisma persistence, and local developer setup.
2. Core learning: onboarding, dashboard, roadmap, lessons, vocabulary, grammar, and progress.
3. Practice: flashcards and spaced repetition, exercises, mistake notebook, reading, and writing.
4. Audio: listening, speech synthesis/recognition, and speaking practice with honest capability limits.
5. AI tutor: provider interface, context-aware tutoring, streaming, rate and usage controls; works only after an operator configures a key.
6. Assessment: HSK practice exams, scoring, analytics, and non-punitive gamification.
7. Administration: role-protected content management and import/export.
8. Production readiness: security, performance, accessibility, responsive checks, automated tests, and deployment documentation.

## Product invariants

- Learner progress, review scheduling, quiz answers, XP and analytics come from persisted events; do not hardcode personal statistics.
- Do not reveal an exercise answer before submission.
- Objective exercise scoring runs on the server. Do not fabricate pronunciation, AI, or handwriting scores.
- Store password hashes, isolate private records by user, and never expose provider secrets to the browser.
- Do not copy protected brand/UI/content from products named in the prompt. Mark sample curriculum and sample exams clearly.
- Learning may resume at the saved lesson step. Reloading must not reset flashcard scheduling.

## MVP acceptance

An authenticated learner can choose a goal, view a versioned HSK roadmap, complete and resume one lesson, hear vocabulary, answer exercises, review persisted flashcards, inspect mistakes and progress, complete a sample exam, and use the product on desktop and mobile. AI tutoring becomes available only when configured. Learning data persists in PostgreSQL.

## External dependencies and limits

AI provider credentials and paid speech services are optional, unconfigured dependencies. Use browser speech APIs only where supported and report recognition match rather than phonetic accuracy unless a reliable scoring provider is configured. Content imports require a lawful source, version, and license. Do not deploy or provision paid infrastructure as part of local implementation.

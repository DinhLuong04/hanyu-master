# HanYu Master — database design

## Foundation models

- `User`: unique email, display name, password hash, role, timestamps; never store plaintext password.
- Auth.js adapter records (`Account`, `Session`, `VerificationToken`) where the configured provider/session strategy uses them.
- `UserProfile`: current level, learning goal, daily study target, onboarding completion.
- `UserPreference`: interface theme, audio speed, and other explicit user settings.
- `Curriculum`: language direction, version, HSK scheme, publication status.

## Learning model, added with features

`HSKLevel` → `Unit` → `Lesson` → `LessonStep`; content records include publication state and curriculum version. Vocabulary, examples, grammar, dialogues, exercises and options are content owned by a curriculum. `UserLessonProgress`, `UserVocabularyProgress`, `UserGrammarProgress`, `FlashcardReview`, `StudySession`, `UserAnswer` and `Mistake` are user-owned records. Exams, attempts, answers, AI conversations/usage, achievements, goals, activity, and streaks are introduced with their respective phases.

## Invariants

- Add foreign keys, unique keys and indexes from actual access patterns.
- Scope every private read and write to the authenticated `userId`.
- Persist lesson position and review schedule so reloads do not erase progress.
- Use transactions when an operation updates related progress, answers, streaks, or XP together; add idempotency protection where a repeated submission could award twice.
- Store timestamps in UTC and localize display in the UI.
- Migrations are forward-only. Never reset a database containing user data.

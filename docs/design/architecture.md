# HanYu Master — architecture

## Foundation

- Next.js App Router with React and strict TypeScript.
- PostgreSQL with Prisma ORM migrations. Prisma 7 uses the `prisma-client` generator with an explicit output path and PostgreSQL driver adapter.
- Auth.js for server-managed sessions. Initial local account flow uses email/password, stores only a password hash, and does not depend on a social provider or email service. JWT sessions support the Credentials provider; database models remain ready for Auth.js adapters where used.
- Zod validates external input. Server-side data access and business rules stay out of client components.
- Tailwind CSS tokens and reusable accessible primitives; add Shadcn/UI components only when a real screen needs them.
- Vitest for deterministic unit/UI checks and Playwright for browser flows.

## Source organization

```text
src/
  app/                 routes, layouts, route handlers
  components/          layout and shared UI
  features/            auth, onboarding, learning, practice, audio, AI, analytics
  lib/                 Prisma client, validation, shared utilities
  services/            cross-route application operations
  providers/           AI and speech provider interfaces
prisma/                schema, migrations, sample seed
tests/                 unit, integration, and browser checks
docs/                  product, architecture, data, API, roadmap, progress
```

Keep feature code near its owner. Use server components for database reads and client components only for interactions/browser APIs. Route handlers expose validated, user-scoped operations; UI code does not query Prisma directly.

## Authentication and learner data

Registration and credentials authentication use the `User` record and an adaptive password hash. Auth.js signs an HTTP-only, secure-in-production cookie. Protected operations derive `userId` from the verified session, never from a client-supplied owner ID. Onboarding preferences and learning progress are persisted through server operations. External email, OAuth, AI, and paid speech providers remain opt-in integrations.

## Data and content

Schema changes use forward Prisma migrations. Curriculum and user progress are separate: content is keyed by curriculum version; progress records are keyed by user and learning item. Small sample seeds are labeled and idempotent. Do not seed fabricated user statistics.

## Render and accessibility

Desktop uses a left navigation/sidebar and centered content; mobile uses touch-sized bottom navigation. Design tokens define color, spacing, type, radius, and shadow. Every data view handles loading, empty, and error states. Chinese text uses a font with Simplified Chinese coverage; preserve a Vietnamese/system fallback.

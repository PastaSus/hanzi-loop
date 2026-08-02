---
project_name: 'hanzi-loop'
user_name: 'Administrator'
date: '2026-08-02'
sections_completed:
  - technology_stack
  - critical_implementation_rules
  - code_organization
  - testing_patterns
  - development_workflow
existing_patterns_found: 18
---

# Project Context for AI Agents

_This file contains critical rules and patterns that AI agents must follow when implementing code in this project. Focus on unobvious details that agents might otherwise miss._

---

## Technology Stack & Versions

| Technology | Version | Purpose |
|-----------|---------|---------|
| **Next.js** | 16.2.6 | App framework (App Router, static export) |
| **React** | 19.2.4 | UI library |
| **TypeScript** | ^5 (strict mode) | Type safety |
| **Tailwind CSS** | v4 | Styling (PostCSS plugin) |
| **Dexie.js** | ^4.4.2 | IndexedDB wrapper for local-first data |
| **Zod** | ^4.4.3 | Runtime schema validation |
| **pinyin-pro** | ^3.28.1 | Pinyin conversion/lookup |
| **Vitest** | ^4.1.7 | Unit testing (happy-dom environment) |
| **ESLint** | ^9 | Linting (next/core-web-vitals config) |
| **@serwist/next** | _(planned)_ | PWA/service worker support |

**Package manager:** pnpm (lockfile: `pnpm-lock.yaml`)

---

## Critical Implementation Rules

### 1. TypeScript Strict Mode is ON

```json
// tsconfig.json
{ "strict": true }
```

- **Always** use explicit types on function signatures and exports
- **Never** use `any` — use `unknown` and narrow with type guards
- **Always** handle `null`/`undefined` explicitly (no implicit undefined returns)
- Zod schemas co-located with types in `types/` directory — **always validate with Zod when writing to DB**

### 2. Local-First / Offline-Only Architecture

- **Zero data leaves the device** — no backend, no API calls, no analytics
- **All persistence via IndexedDB** (Dexie.js) — never localStorage
- **Every feature must work with zero network** — no CDN fallbacks for core features
- All entities include `syncStatus: 'local' | 'synced'` and timestamp fields (`createdAt`, `updatedAt`) for future sync readiness
- UUIDs for all IDs: `generateUUID()` from `@/lib/utils/uuid`

### 3. Dexie DB Schema Management

- Schema defined in `lib/db/schema.ts` as `HanziLoopDB extends Dexie`
- **Version numbers are critical** — must increment `this.version(N+1)` and add new `.stores()` when adding tables or indexes
- Old version blocks must be preserved (do NOT remove previous version blocks)
- Each new table needs its own version block with `.stores({...})`
- CRUD operations live in `lib/db/<domain>-crud.ts` files
- **Always** use `db.transaction()` for multi-table writes

### 4. App Router Conventions

- Routes live in `app/<feature>/page.tsx`
- **Server components by default** — only add `'use client'` when needed (interactivity, hooks)
- Root layout: `app/layout.tsx` → wraps `app/layout-client.tsx` (client component for providers)
- Root page (`app/page.tsx`) redirects to `/review`
- Bottom tab navigation handles routing — no complex nested layouts

### 5. Component Organization

- Components in `components/<feature>/` — one folder per feature domain
- Shared UI components in `components/ui/`
- **Always** use kebab-case for file names (e.g., `dictionary-search.tsx`, not `DictionarySearch.tsx`)
- Export components as named exports, not default exports (except page components)
- Co-locate test files: `component-name.test.tsx` next to `component-name.tsx`

### 6. Hook Patterns

- Custom hooks in `hooks/` directory
- Prefix with `use-` (kebab-case): `use-cloze.ts`, `use-mock-test.ts`
- **Always** handle loading/error states in hooks that query IndexedDB
- Tests colocated: `use-cloze.test.ts` next to `use-cloze.ts`

### 7. Type Definition Conventions

- Core types in `types/index.ts` — interfaces + Zod schemas
- Domain-specific types in `types/<domain>.ts` (e.g., `types/mock-test.ts`, `types/cloze.ts`)
- **Always** export both the TypeScript interface AND the Zod schema
- Use `z.infer<typeof Schema>` to derive types from schemas where possible
- Co-locate type tests: `types/<domain>.test.ts`

### 8. Data Seeding

- HSK seed data in `lib/db/hsk<N>-seed.ts` (one file per HSK level)
- Seeding runs automatically in `initializeDatabase()` on first launch
- Seed data uses `HSK1SeedCard` interface: `{ character, pinyin, definition, exampleSentence }`
- **Never** modify seed data files after initial implementation — they represent immutable vocabulary lists

### 9. Testing Rules

- **Framework:** Vitest with happy-dom environment
- **Setup file:** `lib/test-setup.ts`
- **Test pattern:** `**/*.test.{ts,tsx}`
- **Exclude from tests:** `node_modules`, `.next`, `.opencode`, `.agents`, `.cline`
- Use `@testing-library/react` for component tests
- Use `@testing-library/user-event` for user interaction tests
- **Always** test Zod schema validation in type test files
- **Always** test CRUD operations with real Dexie instances (not mocks) where practical
- Run: `pnpm test` (or `pnpm test:coverage` for coverage report)

### 10. Styling with Tailwind CSS v4

- Use utility classes directly — no CSS modules (except `globals.css`)
- Design tokens defined in `app/globals.css`
- **Dark mode:** uses `class` strategy — toggle via settings
- Tone indicators use custom CSS classes (see `components/ui/tone-indicator.tsx`)
- Mobile-first responsive design — test at 375px, 768px, 1024px breakpoints

### 11. Import Conventions

- Path alias: `@/*` maps to project root (e.g., `@/lib/db/schema`, `@/components/ui/toast`)
- **Never** use relative imports for cross-directory references
- Group imports: React/Next → third-party → internal (`@/`) → relative

### 12. Error Handling

- DB operations: wrap in try/catch, log with `console.error`, show user-facing toast
- Schema validation failures: log full Zod error, throw descriptive message
- Never silently swallow errors — always log or surface to user

### 13. Performance Constraints

- App initial load: < 3s on 3G
- Card flip animation: < 100ms
- SRS calculation: < 50ms per session
- Dictionary search: < 200ms from keystroke
- **Lazy-load** heavy components and data (e.g., CEDICT dictionary index)

### 14. PWA Requirements

- `manifest.json` in public directory
- Service worker for static asset caching
- Offline support for all core features
- Install prompt on supported browsers

---

## Code Organization

```
hanzi-loop/
├── app/                    # Next.js App Router routes
│   ├── layout.tsx          # Root layout (server)
│   ├── layout-client.tsx   # Client wrapper (providers)
│   ├── page.tsx            # Redirects to /review
│   ├── globals.css         # Design tokens + Tailwind
│   ├── review/             # SRS review session
│   ├── decks/              # Deck library + management
│   ├── dictionary/         # Dictionary search
│   ├── cloze/              # Cloze exercises
│   ├── typing/             # Typing practice
│   ├── mock-test/          # HSK mock tests
│   ├── grammar/            # Grammar reference
│   ├── conversation/       # Conversation scenarios
│   ├── reading/            # Graded reading passages
│   ├── podcasts/           # Podcast links
│   ├── tutorial/           # Pinyin/tones tutorial
│   ├── progress/           # Progress dashboard
│   ├── settings/           # Settings + data export
│   └── onboarding/         # First-launch flow
├── components/             # React components (feature-based)
│   ├── ui/                 # Shared UI (toast, tone-indicator, streak-celebration)
│   ├── review/             # Review session components
│   ├── decks/              # Deck management components
│   ├── dictionary/         # Dictionary components
│   ├── exercises/          # Cloze + typing exercise components
│   ├── grammar/            # Grammar lesson components
│   ├── conversation/       # Conversation components
│   ├── reading/            # Reading passage components
│   ├── mock-test/          # Mock test components
│   ├── tutorial/           # Tutorial components
│   ├── onboarding/         # Onboarding components
│   ├── dashboard/          # Progress dashboard components
│   └── layout/             # Layout components (nav, header)
├── contexts/               # React Context providers
│   └── dictionary-context.tsx
├── hooks/                  # Custom React hooks (use-<name>.ts)
├── lib/                    # Business logic + utilities
│   ├── db/                 # Dexie schema, CRUD, seed data
│   ├── srs/                # SM-2 algorithm
│   ├── gamification/       # Streak, XP logic
│   ├── dictionary/         # CEDICT search/index
│   ├── exercises/          # Cloze generation logic
│   ├── grammar/            # Grammar data helpers
│   ├── conversation/       # Conversation data helpers
│   ├── reading/            # Reading passage helpers
│   ├── export/             # Data export (JSON/CSV)
│   └── utils/              # Audio, pinyin, UUID utilities
├── types/                  # TypeScript interfaces + Zod schemas
├── public/                 # Static assets (manifest.json, icons)
├── scripts/                # Build/utility scripts
├── _bmad-output/           # BMad planning + implementation artifacts
└── docs/                   # Project documentation
```

---

## Development Workflow

- **Branch:** feature branches from main
- **Linting:** `pnpm lint` (ESLint with next/core-web-vitals)
- **Testing:** `pnpm test` (Vitest), `pnpm test:coverage` for reports
- **Build:** `pnpm build` (Next.js static export)
- **Dev:** `pnpm dev` (Next.js dev server)
- **Commit:** Conventional commits (`feat:`, `fix:`, `chore:`, `refactor:`)
- **Story files:** `_bmad-output/implementation-artifacts/` — implement stories in order
- **All epics (1-8) are done** — project is feature-complete for Phase 2

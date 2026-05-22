---
stepsCompleted: [1, 2, 3, 4, 5, 6, 7, 8]
lastStep: 8
status: 'complete'
completedAt: '2026-05-22'
updatedAt: '2026-05-22'
inputDocuments:
  - briefs/brief-hanzi-loop-2026-05-20/brief.md
  - prds/prd-hanzi-loop-2026-05-20/prd.md
  - ux-design-specification.md
  - sprint-change-proposal-2026-05-22.md
workflowType: 'architecture'
project_name: 'hanzi-loop'
user_name: 'Administrator'
date: '2026-05-22'
---

# Architecture Decision Document

_This document builds collaboratively through step-by-step discovery. Sections are appended as we work through each architectural decision together._

## Project Context Analysis

### Requirements Overview

**Functional Requirements:**
- **Flashcard System** (FR-001–004): Display vocabulary cards (character, pinyin, definition, example), multiple card types, custom decks with up to 5,000 cards, pre-loaded HSK 1 deck
- **Spaced Repetition** (FR-010–013): SM-2 algorithm, quality rating 0–5, review queue prioritizing due cards
- **Gamification** (FR-020–024): Daily streaks, XP system, configurable daily goal, mastery levels (New → Learning → Review → Mastered)
- **Progress Tracking** (FR-030–031): Dashboard with streak/XP/cards/review forecast, per-deck statistics
- **Data Management** (FR-040–042): IndexedDB local storage, JSON/CSV export, no account required
- **Grammar Lessons** (FR-050–053): Grammar pattern explanations, word-by-word sentence breakdowns, grammar companion cards in SRS queue
- **Conversation Practice** (FR-060–064): Scripted multi-turn dialogues, role-play mode, conversation vocabulary extraction, XP for completions

**Non-Functional Requirements:**
- App loads in < 3s on 3G
- Card flip animation < 100ms
- SRS calculation < 50ms per session
- WCAG 2.1 AA compliance
- Screen reader + keyboard nav support
- Zero data leaves device (privacy by default)
- No tracking/analytics in MVP
- Chrome, Firefox, Safari, Edge (latest 2 versions)
- Mobile: iOS Safari, Chrome Android

**Scale & Complexity:**
- Complexity level: **Low-Medium**
- Primary domain: **Web (PWA)**
- Estimated architectural components: 5–7 core (Flashcard, Rating Bar, SRS Engine, Progress Dashboard, Deck Manager, Data Layer, Streak/XP System)

### Technical Constraints & Dependencies

- **Next.js** (existing) — static/PWA export compatible
- **Tailwind CSS** (existing) — custom design tokens
- **IndexedDB via Dexie.js** — browser-native structured storage
- **Web Speech API** — TTS pronunciation, no server
- **SM-2 algorithm** — custom implementation, no external dependency
- **No backend** — MVP ships as 100% client-side, static hosting on Vercel free tier

### Cross-Cutting Concerns Identified

1. **Offline-first data persistence** — Every feature must work with zero network
2. **IndexedDB schema design** — Must support SRS review history, decks, cards, user settings, streak data
3. **Performance on low-end mobile devices** — Animation, SRS calculation, DB queries all constrained
4. **PWA caching strategy** — Service worker for static assets, no dynamic caching needed
5. **Future extensibility** — Schema should tolerate future sync additions (timestamps, sync status fields)

## Starter Template Evaluation

### Primary Technology Domain
**Web PWA** — single-page, client-only application

### Current Project State
Project is already bootstrapped and up-to-date:
- **Next.js** 16.2.6 — static export + PWA support
- **React** 19.2.4 — latest stable
- **Tailwind CSS** v4 — with PostCSS
- **TypeScript** ^5 — strict mode available
- **ESLint** ^9 — with next/core-web-vitals config

### Next Steps to Add
The following dependencies need to be added for the architecture:
- **Dexie.js** — IndexedDB wrapper for structured data storage
- **@serwist/next** — PWA/service worker support (modern替代 for next-pwa)
- **Testing framework** — Vitest (to be decided)

### Rationale
No starter re-initialization needed. Existing setup is current and appropriate for a local-first PWA. Adding dependencies incrementally is the right approach for this scale.

## Core Architectural Decisions

### Decision Priority Analysis

**Critical Decisions (Block Implementation):**
- State management: React Context + useReducer (no extra dependencies, sufficient for single-page app)
- Data layer: Dexie.js with timestamps prepared for future sync
- Component architecture: Feature-based folders

**Important Decisions (Shape Architecture):**
- Testing: Vitest + React Testing Library
- PWA: @serwist/next for service worker + offline caching
- CSS: Tailwind v4 custom design tokens (no CSS-in-JS)

**Deferred Decisions (Post-MVP):**
- Backend API layer (cloud sync, deck sharing)
- Authentication (no accounts in MVP)
- Monitoring/analytics (no tracking in MVP)

### Data Architecture

| Decision | Choice | Rationale |
|----------|--------|-----------|
| Storage | IndexedDB via Dexie.js | Browser-native structured storage, async API |
| Schema fields | Include `createdAt`, `updatedAt`, `syncStatus` | Trivial now, painful to retrofit for future sync |
| Card schema | character, pinyin, definition, exampleSentence, audioUrl (optional) | Per PRD FR-003 |
| Review data | cardId, easinessFactor, repetitionCount, interval, nextReviewDate, lastReviewDate, qualityHistory | SM-2 algorithm requirements |
| Grammar lesson data | GrammarLesson: patternName, explanation, hskLevel, examples (sentence + word breakdown) | Structured JSON lesson content, community-contributable format |
| Conversation scenario data | ConversationScenario: title, description, dialogues (speaker + text), role-play support | Scripted multi-turn dialogues, no AI generation |
| Grammar progress | GrammarProgress: grammarLessonId, status, lastReviewed, accuracy | Per-user grammar mastery tracking |
| Data validation | Zod schemas for all entities | Type-safe runtime validation, pairs with TypeScript |

### Frontend Architecture

| Decision | Choice | Rationale |
|----------|--------|-----------|
| State management | React Context + useReducer | Sufficient for review session state, no extra dependencies |
| Component structure | Feature-based folders (`components/review/`, `components/decks/`, `components/dashboard/`, `components/settings/`) | Scales well, clear ownership |
| Routing | Next.js App Router (file-based) | Already configured |
| Styling | Tailwind v4 + custom design tokens | Already configured, ink/paper aesthetic |
| Dark mode | Tailwind `darkMode: 'class'` toggle | UX spec requirement |
| Animations | CSS transitions (card flip < 100ms) | Performance critical, no Framer Motion needed for MVP |

### Infrastructure & Deployment

| Decision | Choice | Rationale |
|----------|--------|-----------|
| Hosting | Vercel (free tier, static export) | Zero cost, global CDN, existing project |
| PWA | @serwist/next | Modern, maintained service worker library |
| Offline strategy | Static asset caching via service worker + IndexedDB for data | Every feature works with zero network |

### Testing Strategy

| Decision | Choice | Rationale |
|----------|--------|-----------|
| Framework | Vitest | Fast, TypeScript-native, compatible with Next.js |
| UI testing | React Testing Library | Component behavior testing |
| E2E | Playwright (deferred) | Post-MVP for critical user flows |

### Decision Impact Analysis

**Implementation Sequence:**
1. Dexie.js setup + schema definitions (data layer foundation)
2. SM-2 SRS engine (core algorithm, no UI dependency)
3. Flashcard component + review flow (core UI loop)
4. Deck management + card creation
5. Streak/XP gamification layer
6. Progress dashboard
7. PWA + service worker (polish)

**Cross-Component Dependencies:**
- All features depend on Dexie.js schema being established first
- Review flow depends on SM-2 engine
- Dashboard depends on review history data
- Streak system depends on daily session completion tracking

## Implementation Patterns & Consistency Rules

### Naming Patterns

| Context | Convention | Example |
|---------|------------|---------|
| Files | `kebab-case` | `review-session.tsx`, `deck-list.tsx` |
| Components | `PascalCase` | `Flashcard`, `RatingBar`, `StreakBadge` |
| Functions/variables | `camelCase` | `getDueCards()`, `calculateInterval()` |
| IndexedDB tables | `camelCase` | `reviewData`, `deck`, `card` |
| CSS classes | Tailwind utility | No custom CSS classes unless necessary |
| Constants/enums | `UPPER_SNAKE_CASE` | `DAILY_GOAL_XP`, `MIN_EF` |

### Structure Patterns

| Pattern | Rule |
|---------|------|
| Tests | Co-located next to component (`component.test.tsx`) |
| Utilities | Domain-organized under `lib/` (`lib/db/`, `lib/srs/`, `lib/gamification/`) |
| Components | Feature-based folders under `components/` |
| Types | Shared types in `types/`, domain types co-located |
| Hooks | Custom hooks in `hooks/`, domain hooks in feature folders |

### Format Patterns

| Context | Convention | Example |
|---------|------------|---------|
| JSON fields | `camelCase` | `easinessFactor`, `nextReviewDate` |
| Dates | ISO 8601 strings | `2026-05-20T12:00:00Z` |
| API responses | N/A (no backend) | — |
| Boolean props | `is*`, `has*` prefix | `isFlipped`, `hasAudio` |

### Error Handling Patterns

| Context | Approach |
|---------|----------|
| Form validation | Inline field errors |
| System errors | Toast notification (auto-dismiss) |
| SRS engine errors | Throw typed errors, catch in review flow |
| Data layer errors | Dexie.js transaction error handling |
| Loading states | Skeleton or spinner per component |

### State Management Patterns

| Context | Pattern |
|---------|---------|
| Review session | React Context + useReducer |
| Component state | `useState` for local UI state |
| Derived state | `useMemo` / `useCallback` |
| Side effects | `useEffect` for IndexedDB reads |
| Actions | Dispatch action objects with `type` string |

### Enforcement Guidelines

**All agents MUST:**
- Use TypeScript strict mode
- Follow existing naming conventions (check project first)
- Co-locate tests with source files
- Use Tailwind utility classes only (no CSS modules)
- Handle loading, error, and empty states for every data-dependent component

## Project Structure & Boundaries

### Complete Project Directory Structure
```
hanzi-loop/
├── app/                              # Next.js App Router pages
│   ├── globals.css                   # Tailwind entry + custom tokens
│   ├── layout.tsx                    # Root layout (theme, nav)
│   ├── page.tsx                      # Landing → redirects to review
│   ├── review/
│   │   └── page.tsx                  # Daily review session
│   ├── decks/
│   │   ├── page.tsx                  # Deck library
│   │   └── [id]/
│   │       └── page.tsx              # Single deck view
│   ├── progress/
│   │   └── page.tsx                  # Dashboard / stats
│   ├── grammar/
│   │   ├── page.tsx                  # Grammar lesson list
│   │   └── [id]/
│   │       └── page.tsx              # Single grammar lesson view
│   ├── conversation/
│   │   ├── page.tsx                  # Conversation scenario list
│   │   └── [id]/
│   │       └── page.tsx              # Dialogue player / role-play
│   └── settings/
│       └── page.tsx                  # Export, theme, goals
├── components/
│   ├── review/
│   │   ├── flashcard.tsx             # Card front/back + flip
│   │   ├── rating-bar.tsx            # Again/Hard/Good/Easy
│   │   └── session-progress.tsx      # Progress bar
│   ├── decks/
│   │   ├── deck-card.tsx             # Deck list item
│   │   └── card-form.tsx             # Add/edit card form
│   ├── dashboard/
│   │   ├── streak-display.tsx
│   │   ├── stats-overview.tsx
│   │   └── review-forecast.tsx
│   ├── grammar/
│   │   ├── grammar-lesson-viewer.tsx   # Pattern explanation + breakdown
│   │   └── grammar-card.tsx            # Grammar pattern flashcard
│   ├── conversation/
│   │   ├── dialogue-player.tsx         # Multi-turn dialogue display
│   │   └── role-play-session.tsx       # Role-prompt-response flow
│   ├── ui/
│   │   ├── button.tsx
│   │   └── toast.tsx
│   └── layout/
│       ├── nav-bar.tsx               # Bottom tab bar
│       └── theme-toggle.tsx
├── lib/
│   ├── db/
│   │   ├── schema.ts                 # Dexie.js table definitions
│   │   ├── deck-crud.ts              # Deck CRUD operations
│   │   ├── card-crud.ts              # Card CRUD operations
│   │   └── review-crud.ts            # Review history queries
│   ├── srs/
│   │   ├── sm2.ts                    # SM-2 algorithm
│   │   └── scheduler.ts              # Due card queue logic
│   ├── grammar/
│   │   └── lessons.ts                # Grammar lesson content + logic
│   ├── conversation/
│   │   ├── scenarios.ts              # Conversation scenario data
│   │   └── role-play.ts              # Role-play scoring logic
│   └── gamification/
│       ├── streak.ts                 # Streak calculation
│       └── xp.ts                     # XP system
├── hooks/
│   ├── use-review-session.ts         # Review flow state machine
│   ├── use-deck.ts                   # Deck data hooks
│   ├── use-grammar-lesson.ts         # Grammar lesson data & progress
│   └── use-conversation.ts           # Dialogue + role-play state
├── types/
│   ├── deck.ts
│   ├── card.ts
│   ├── review.ts
│   ├── user.ts
│   ├── grammar.ts                    # Grammar lesson types
│   └── conversation.ts               # Conversation scenario types
├── __tests__/
│   ├── srs/
│   │   └── sm2.test.ts
│   └── components/
│       ├── flashcard.test.tsx
│       └── rating-bar.test.tsx
├── public/
│   ├── manifest.json                 # PWA manifest
│   └── icons/                        # PWA icons
└── (config files already exist)
```

### Requirements to Structure Mapping

| Feature | Route | Components | Data/Logic |
|---------|-------|------------|------------|
| Review session | `app/review/` | `components/review/flashcard`, `rating-bar`, `session-progress` | `hooks/use-review-session`, `lib/srs/`, `lib/db/review-crud` |
| Deck management | `app/decks/` | `components/decks/deck-card`, `card-form` | `hooks/use-deck`, `lib/db/deck-crud`, `lib/db/card-crud` |
| Progress dashboard | `app/progress/` | `components/dashboard/streak-display`, `stats-overview`, `review-forecast` | `lib/db/review-crud`, `lib/gamification/` |
| Grammar lessons | `app/grammar/` | `components/grammar/grammar-lesson-viewer`, `grammar-card` | `hooks/use-grammar-lesson`, `lib/grammar/lessons` |
| Conversation practice | `app/conversation/` | `components/conversation/dialogue-player`, `role-play-session` | `hooks/use-conversation`, `lib/conversation/scenarios`, `lib/conversation/role-play` |
| Settings | `app/settings/` | Shared UI components | `lib/db/schema` (read/write settings) |

### Data Flow
1. **User opens app** → App loads due cards from IndexedDB via Dexie.js
2. **Review session** → `use-review-session` hook manages state machine (show → flip → rate → next)
3. **Rating submitted** → SM-2 engine calculates new interval, Dexie.js updates review data
4. **Session ends** → Streak/XP calculated and persisted
5. **Dashboard** reads aggregated review history for stats display
6. **Grammar lesson** → User browses/app loads grammar lesson from JSON content, marks progress in `grammarProgress` table
7. **Grammar companion cards** → Completed lessons generate SRS cards in review queue with grammar badge
8. **Conversation scenario** → User reads/listens to dialogue, word taps show dictionary popup
9. **Role-play** → `use-conversation` hook manages prompt → reveal → rate cycle, score persisted
10. **Conversation vocabulary** → New words from dialogues optionally added to Conversation Vocabulary deck

## Architecture Validation Results

### Coherence Validation ✅

**Decision Compatibility:** All technology choices are compatible — Next.js 16, React 19, Tailwind v4, Dexie.js, and Web Speech API operate in the same runtime environment with no version conflicts.

**Pattern Consistency:** Naming conventions (kebab-case files, PascalCase components, camelCase code) align with React/Next.js ecosystem standards. Feature-based folders match the App Router page structure.

**Structure Alignment:** Project structure cleanly separates concerns (app/ for routes, components/ for UI, lib/ for logic, hooks/ for stateful behavior) with clear boundaries between layers.

### Requirements Coverage Validation ✅

**Functional Requirements Coverage:**
- FR-001–004 (Flashcard System): Covered by `components/review/flashcard.tsx` + `lib/db/card-crud.ts`
- FR-010–013 (SRS): Covered by `lib/srs/sm2.ts` + `lib/srs/scheduler.ts`
- FR-020–024 (Gamification): Covered by `lib/gamification/` + `components/dashboard/`
- FR-030–031 (Progress Tracking): Covered by `app/progress/` + `components/dashboard/`
- FR-040–042 (Data Management): Covered by `lib/db/schema.ts` + export UI in `app/settings/`
- FR-050–053 (Grammar Lessons): Covered by `app/grammar/` + `components/grammar/` + `lib/grammar/lessons.ts`
- FR-060–064 (Conversation Practice): Covered by `app/conversation/` + `components/conversation/` + `lib/conversation/`

**Non-Functional Requirements Coverage:**
- NFR-001 (< 3s load): PWA static export with service worker caching
- NFR-002 (< 100ms flip): CSS transitions, no JS animation library overhead
- NFR-003 (< 50ms SRS): Pure JS SM-2 implementation, no I/O during calculation
- NFR-010–012 (Accessibility): WCAG 2.1 AA enforcement in pattern guidelines
- NFR-020–022 (Privacy): No backend, no accounts, no analytics, no third-party data
- NFR-030–031 (Browser): Standard web stack supports all target browsers

### Implementation Readiness Validation ✅

**Decision Completeness:** All critical decisions (state management, data layer, component architecture) documented with rationale. Versions verified against current package.json.

**Structure Completeness:** 50+ files mapped across 10 directories. Every component, route, and module has a designated location.

**Pattern Completeness:** Naming, structure, format, error handling, and state management patterns documented with concrete examples and anti-pattern avoidance.

### Gap Analysis Results

**Critical Gaps:** None identified.

**Important Gaps:** None identified.

**Nice-to-Have Gaps:**
- SWR/React Query not needed (no API layer), but could simplify IndexedDB reads in future
- Storybook not included (low-value for 5-7 component MVP)
- E2E tests deferred to post-MVP

### Architecture Completeness Checklist

**Requirements Analysis**
- [x] Project context thoroughly analyzed
- [x] Scale and complexity assessed
- [x] Technical constraints identified
- [x] Cross-cutting concerns mapped

**Architectural Decisions**
- [x] Critical decisions documented with versions
- [x] Technology stack fully specified
- [x] Integration patterns defined
- [x] Performance considerations addressed

**Implementation Patterns**
- [x] Naming conventions established
- [x] Structure patterns defined
- [x] Communication patterns specified
- [x] Process patterns documented

**Project Structure**
- [x] Complete directory structure defined
- [x] Component boundaries established
- [x] Integration points mapped
- [x] Requirements to structure mapping complete

### Architecture Readiness Assessment

**Overall Status:** READY FOR IMPLEMENTATION

**Confidence Level:** High

**Key Strengths:**
- Clean separation of concerns with clear boundaries
- No external API dependencies — fully self-contained
- Offline-first by design with no network assumptions
- SM-2 algorithm is well-understood and documented
- Feature-based structure scales cleanly

**Areas for Future Enhancement:**
- Add SWR or TanStack Query for IndexedDB reads when complexity grows
- Revisit E2E testing with Playwright for post-MVP user flows
- Consider FSRS algorithm for v2 if SM-2 retention data suggests improvement

### Implementation Handoff

**AI Agent Guidelines:**
- Follow all architectural decisions exactly as documented
- Use implementation patterns consistently across all components
- Respect project structure and boundaries
- Refer to this document for all architectural questions

**First Implementation Priority (Original Epic 1-4):**
1. Install Dexie.js dependency
2. Create `lib/db/schema.ts` with table definitions
3. Implement `lib/srs/sm2.ts` algorithm
4. Build `components/review/flashcard.tsx` + review flow

**Grammar & Conversation Additions (Epic 5):**
1. Add `GrammarLesson`, `ConversationScenario`, `GrammarProgress` to Dexie.js schema
2. Create `lib/grammar/lessons.ts` with lesson content structure
3. Create `lib/conversation/scenarios.ts` with dialogue data
4. Build `components/grammar/grammar-lesson-viewer.tsx` + lesson flow
5. Build `components/conversation/dialogue-player.tsx` + role-play flow
6. Create JSON content files for initial grammar lessons and conversation scenarios

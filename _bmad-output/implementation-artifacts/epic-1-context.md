# Epic 1 Context: Core Review Loop

<!-- Compiled from planning artifacts. Edit freely. Regenerate with compile-epic-context if planning docs change. -->

## Goal

Users open the app, complete a first-launch onboarding, review due cards from the HSK 1 deck, flip cards to reveal answers, rate their recall quality, hear pronunciation via Web Speech API, and see session progress — all with zero network required.

## Status: **COMPLETE** 🎉

## Stories

- Story 1.1: Seed HSK 1 Deck & Display First Card (DONE)
- Story 1.2: Implement SM-2 SRS Algorithm & Scheduler (DONE)
- Story 1.3: Build Interactive Review Session UI (DONE)
- Story 1.4: First-Launch Onboarding Flow (DONE)

## Requirements & Constraints

- Display cards with character, pinyin, definition, and optional example sentence (FR-001, FR-002)
- Seed HSK 1 deck (~150-200 characters) into IndexedDB on first launch (FR-004, FR-040)
- Implement SM-2 algorithm: EF (min 1.3), repetition count, interval, next review date per card (FR-010, FR-011)
- Quality rating 0-5 persisted with each review (FR-012)
- Review queue returns due cards first (ordered by oldest due date), then new cards up to a configurable limit (FR-013)
- Card flip animation must complete in < 100ms (NFR-002)
- SRS calculation must finish < 50ms for up to 50 cards (NFR-003)
- Review flow must be keyboard-navigable (Tab/Enter/1-4) and screen-reader accessible with ARIA live regions (NFR-010, NFR-011, NFR-012)
- All data stored locally via IndexedDB with Dexie.js — no backend, no accounts, no data leaves device (NFR-020, NFR-021, NFR-022)
- Targeted browsers: Chrome, Firefox, Safari, Edge latest 2 versions + iOS Safari + Chrome Android (NFR-030, NFR-031)
- Include `createdAt`, `updatedAt`, `syncStatus` fields in all schema tables for future sync prep

## Technical Decisions

- **Data layer**: Dexie.js with typed tables (Deck, Card, ReviewData, User) defined in `lib/db/schema.ts`; Zod schemas for runtime validation
- **SRS engine**: Custom SM-2 implementation in `lib/srs/sm2.ts` (pure function, no I/O); scheduler in `lib/srs/scheduler.ts` for queue logic
- **Review session state**: React Context + useReducer via `hooks/use-review-session.ts` — manages show → flip → rate → next state machine
- **Audio**: Web Speech API (browser-native TTS, no server dependency)
- **Card flip**: CSS transforms/transitions (no JS animation library, target < 100ms)
- **Animations**: No Framer Motion — CSS transitions only for MVP
- **HSK 1 seed data**: Hardcoded JSON array seeded on first launch (no network fetch)
- **Persistence**: Dexie.js transactions for all CRUD; offline-first — no network required for any Epic 1 feature

## UX & Interaction Patterns

- **Flashcard**: Front shows Chinese character (32-48px); tap flips to reveal pinyin, definition, and auto-plays audio. ARIA live region announces card content for screen readers.
- **Rating Bar**: Four buttons (Again / Hard / Good / Easy) mapped to SM-2 quality ratings. 48px minimum tap targets. Keyboard shortcuts 1-4.
- **Progress Bar**: Real-time session progress (cards completed vs total due).
- **Audio Button**: Replay pronunciation via Web Speech API.
- **Swipe**: Swipe left = Again, swipe right = Good.
- **Undo**: Appears for 5s after rating, reverts the last rating.
- **Onboarding flow**: Welcome screen → HSK 1 deck auto-selected → 3-card tutorial (learn tap-flip and rate) → Set daily XP goal → Start daily review.
- **Session complete**: Shows cards reviewed, XP earned, next review time with encouraging tone — no pressure.

## Cross-Story Dependencies

- 1.2 (SM-2) depends on 1.1 (Dexie.js schema + deck seeding provides the data structures and storage the algorithm operates on)
- 1.3 (Review UI) depends on 1.2 (SM-2 engine powers rating → next-interval calculation that the session flow must call after each card)
- 1.4 (Onboarding) depends on 1.1 (seeded HSK 1 deck provides the tutorial cards) and 1.3 (onboarding transitions into the review session UI)

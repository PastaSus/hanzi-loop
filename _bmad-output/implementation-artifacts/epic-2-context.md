# Epic 2 Context: Deck & Card Management

<!-- Compiled from planning artifacts. Edit freely. Regenerate with compile-epic-context if planning docs change. -->

## Goal

Users can browse the pre-loaded HSK 1 deck, create custom decks, and add/edit/delete cards with pinyin auto-fill.

## Status: **COMPLETE** 🎉

## Stories

- **Story 2.1:** Deck Library & Pre-loaded HSK 1 Deck View (DONE)
  - `app/decks/page.tsx` — Deck library with list of all decks
  - `app/decks/[id]/page.tsx` — Deck detail with paginated card list + mastery status
  - `components/decks/deck-card.tsx` — Deck list item card component
  - `components/decks/card-row.tsx` — Card row with mastery status badges
  - `components/decks/empty-state.tsx` — Empty state for empty decks

- **Story 2.2:** Custom Deck & Card CRUD (DONE)
  - `components/decks/new-deck-dialog.tsx` — Modal dialog for deck creation
  - `components/decks/add-card-form.tsx` — Inline form with validation + pinyin auto-fill
  - `components/decks/edit-card-dialog.tsx` — Edit dialog for existing cards
  - `lib/db/deck-crud.ts` — Backend CRUD (getAll, getById, create, delete, updateCardCount)
  - `lib/db/card-crud.ts` — Backend CRUD (getByDeckId, getById, create, update, delete, paginated)

## Requirements & Constraints

- **FR-003:** User can create custom decks and add/edit/delete cards (min: character + pinyin + definition, max 5,000 cards per deck)
- **FR-004:** Pre-loaded HSK Level 1 deck (150-200 characters)
- **UX-DR4:** Deck Card component — deck list item in deck library
- **UX-DR16:** Custom deck creation flow — Decks tab → + New Deck → Name deck → Add cards (character, auto-fill pinyin, definition) → Save → Start reviewing
- All data stored locally via IndexedDB with Dexie.js — no backend
- Every data-dependent component handles loading, error, and empty states

## Technical Decisions

- **Backend CRUD**: Pure Dexie.js queries in `lib/db/deck-crud.ts` and `lib/db/card-crud.ts`
- **Pagination**: Offset/limit via Dexie.js (page size 50)
- **Mastery status**: Derived from SM-2 params (New: rep=0, Learning: rep<3, Review: rep>=3, Mastered: interval>=21)
- **Pinyin auto-fill**: `lib/utils/pinyin.ts` maps characters to pinyin
- **Card creation**: Transactional — creates both Card + ReviewData record atomically
- **Deck deletion**: Cascading — deletes cards + review data in transaction

## UX & Interaction Patterns

- **Decks tab**: Navigate from bottom nav to see all decks as cards
- **New Deck**: Floating button → modal dialog (name + optional description)
- **Deck Detail**: Header with deck name + back button, paginated card list
- **Card row**: Character, pinyin, definition, mastery badge
- **Add Card**: Inline form below the card list, toggled by "+" button
- **Edit Card**: Dialog pre-filled with existing data, save updates in place
- **Delete Card**: Confirm dialog, removes card + review data
- **Empty state**: Encouraging message with prominent "+" button to add first card
- **Built-in decks**: Badge label, no delete option

## Cross-Story Dependencies

- 2.1 (Deck Library) depends on Epic 1 (DB schema, HSK 1 seed data)
- 2.2 (Custom CRUD) depends on 2.1 (deck pages provide the UI to host CRUD forms)
- Deck components may be reused by Epic 3 (Progress dashboard per-deck stats)
- Card CRUD feeds into the review queue (Epic 1) — new cards are reviewable immediately

## Test Coverage

- `components/decks/deck-card.test.tsx` — Deck card rendering and interaction
- `components/decks/card-row.test.tsx` — Card row with mastery status
- `components/decks/add-card-form.test.tsx` — Form validation and pinyin auto-fill
- `components/decks/new-deck-dialog.test.tsx` — Dialog open/close and validation
- `components/decks/empty-state.test.tsx` — Empty state rendering
- **Total: 36 tests passing**

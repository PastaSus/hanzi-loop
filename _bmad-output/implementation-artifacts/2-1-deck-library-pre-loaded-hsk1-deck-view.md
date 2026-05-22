---
story_id: 2-1
story_key: 2-1-deck-library-pre-loaded-hsk1-deck-view
epic: 2
title: Deck Library & Pre-loaded HSK 1 Deck View
status: completed
created: 2026-05-22T00:00:00Z
modified: 2026-05-22T12:00:00Z
---

# Story 2.1: Deck Library & Pre-loaded HSK 1 Deck View

## Story Header

**Story ID:** 2.1  
**Epic:** 2 — Deck & Card Management  
**Key:** 2-1-deck-library-pre-loaded-hsk1-deck-view  
**Status:** ready-for-dev  
**Priority:** High (blocks 2.2)

---

## User Story Statement

As a learner,
I want to see all available decks and browse the HSK 1 deck contents,
So that I understand what vocabulary is available to study.

---

## Acceptance Criteria (BDD Format)

### Criterion 1: Deck Library View

```gherkin
Given the app has the HSK 1 deck seeded
When I navigate to the Decks tab
Then I see a list of decks showing each deck's name, card count, and mastery progress
And the HSK 1 deck is displayed as a built-in deck
```

**Key Details:**
- Decks shown as cards in a list/grid layout
- Each deck displays: name, description, card count, isBuiltIn badge
- Loading state shows skeleton/spinner
- Empty state shown if no decks exist (should not happen in normal flow due to HSK 1 seed)
- Error state shown if DB read fails

### Criterion 2: Deck Detail View

```gherkin
Given I tap on the HSK 1 deck
When the deck detail view opens
Then I see a paginated list of all cards in the deck with character, pinyin, and definition
And each card shows its current mastery status (New / Learning / Review / Mastered)
```

**Key Details:**
- Paginated list with configurable page size (default 50)
- Each row shows: character, pinyin, definition, mastery status badge
- Cards sortable by creation date
- Loading/error/empty states for all data-fetching paths
- Deck name shown in page header
- Delete deck option with confirmation dialog

### Criterion 3: Mastery Status Display

```gherkin
Given I am viewing cards in a deck
When a card has review history
Then its mastery status is derived from SM-2 parameters:
  - New: never reviewed (repetitionCount === 0)
  - Learning: repetitionCount < 3
  - Review: repetitionCount >= 3
  - Mastered: interval >= 21 days
```

---

## Tasks / Subtasks

- [x] Create `lib/db/deck-crud.ts` — CRUD operations for decks
- [x] Create `lib/db/card-crud.ts` — CRUD operations for cards
- [x] Create `components/decks/deck-card.tsx` — deck list item component
- [x] Create `components/decks/card-row.tsx` — card list item with mastery status
- [x] Create `components/decks/empty-state.tsx` — empty state component
- [x] Create `app/decks/page.tsx` — deck library page
- [x] Create `app/decks/[id]/page.tsx` — deck detail page
- [x] Write tests for deck and card components

---

## Dev Notes

### Existing Code Patterns to Follow

- CRUD functions in `lib/db/` follow async/await + try/catch pattern
- Pages use `'use client'` with `useState`/`useEffect` for data loading
- Components follow feature-based folder structure in `components/decks/`
- All data-fetching paths handle loading, error, and empty states
- Pagination uses offset/limit via Dexie.js

### Files Already Created

| File | Purpose |
|------|---------|
| `lib/db/deck-crud.ts` | Deck CRUD (getAll, getById, create, delete, updateCardCount) |
| `lib/db/card-crud.ts` | Card CRUD (getByDeckId, getById, create, update, delete, paginated) |
| `components/decks/deck-card.tsx` | Deck list item card |
| `components/decks/card-row.tsx` | Card row with mastery status |
| `components/decks/add-card-form.tsx` | Add card form |
| `components/decks/edit-card-dialog.tsx` | Edit card dialog |
| `components/decks/new-deck-dialog.tsx` | New deck dialog |
| `components/decks/empty-state.tsx` | Empty state component |
| `app/decks/page.tsx` | Deck library page |
| `app/decks/[id]/page.tsx` | Deck detail page |

### References

- **Epic definition** — [Source: _bmad-output/planning-artifacts/epics.md:348-369]
- **FR-003, FR-004** — [Source: _bmad-output/planning-artifacts/epics.md:30-33]
- **Architecture — Deck management** — [Source: _bmad-output/planning-artifacts/architecture.md:324]
- **UX-DR4, UX-DR16** — [Source: _bmad-output/planning-artifacts/epics.md:146, 167]
- **Deck CRUD** — [Source: lib/db/deck-crud.ts]
- **Card CRUD** — [Source: lib/db/card-crud.ts]

## Dev Agent Record

### Agent Model Used

Claude (Epic 1 implementation)

### Completion Notes List

Story 2.1 was implemented as part of Epic 1 implementation velocity. All components, CRUD operations, and pages are complete. See existing source files in `components/decks/`, `lib/db/`, and `app/decks/`.

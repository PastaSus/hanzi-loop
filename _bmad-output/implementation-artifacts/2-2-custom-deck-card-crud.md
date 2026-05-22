---
story_id: 2-2
story_key: 2-2-custom-deck-card-crud
epic: 2
title: Custom Deck & Card CRUD
status: completed
created: 2026-05-22T00:00:00Z
modified: 2026-05-22T12:00:00Z
---

# Story 2.2: Custom Deck & Card CRUD

## Story Header

**Story ID:** 2.2  
**Epic:** 2 — Deck & Card Management  
**Key:** 2-2-custom-deck-card-crud  
**Status:** ready-for-dev  
**Priority:** High (depends on 2.1)

---

## User Story Statement

As a learner,
I want to create custom decks and add my own vocabulary cards,
So that I can study words beyond the pre-loaded HSK 1 deck.

---

## Acceptance Criteria (BDD Format)

### Criterion 1: Create Custom Deck

```gherkin
Given I am on the Decks tab
When I tap "+ New Deck"
Then I can enter a deck name and optional description
And the deck is created and appears in the deck list
```

**Key Details:**
- Modal dialog for deck creation (name required, description optional)
- Validation on empty name
- Deck appears immediately in list after creation
- Navigate to new deck detail page on creation

### Criterion 2: Add Card to Deck

```gherkin
Given I open a custom deck
When I tap "Add Card"
Then I see a form with fields for character, pinyin, definition, and optional example sentence
And pinyin is auto-filled from the character when possible
And the card is saved with validation (character and definition required)
```

**Key Details:**
- Inline form toggled via show/hide
- Pinyin auto-fill via `lib/utils/pinyin.ts`
- Validation: character required, definition required
- Card appears in list immediately after save
- ReviewData record created automatically with default SM-2 values

### Criterion 3: Edit and Delete Cards

```gherkin
Given I am viewing a card in a custom deck
When I tap Edit or Delete
Then I can modify the card's fields or remove it from the deck
```

**Key Details:**
- Edit dialog pre-filled with existing card data
- Delete button with confirmation
- Card removed from list immediately after delete
- ReviewData cleaned up on card deletion

### Criterion 4: Empty Deck State

```gherkin
Given a custom deck is empty
When I view it
Then an empty state encourages me to add the first card with a prominent "+" button
```

---

## Tasks / Subtasks

- [x] Create `components/decks/new-deck-dialog.tsx` — modal for creating decks
- [x] Create `components/decks/add-card-form.tsx` — inline form for adding cards
- [x] Create `components/decks/edit-card-dialog.tsx` — dialog for editing cards
- [x] Implement `lib/utils/pinyin.ts` — pinyin auto-fill utility
- [x] Wire up create/update/delete in deck detail page
- [x] Write tests for all deck/card interactions

---

## Dev Notes

### Files Already Created

| File | Purpose |
|------|---------|
| `components/decks/new-deck-dialog.tsx` | Modal dialog for creating a new deck |
| `components/decks/add-card-form.tsx` | Inline form with validation + pinyin auto-fill |
| `components/decks/edit-card-dialog.tsx` | Dialog pre-filled with existing card data |
| `lib/utils/pinyin.ts` | Pinyin auto-fill utility |

### Test Files

| File | Tests |
|------|-------|
| `components/decks/deck-card.test.tsx` | Deck card rendering |
| `components/decks/card-row.test.tsx` | Card row + mastery status |
| `components/decks/add-card-form.test.tsx` | Add card form validation |
| `components/decks/new-deck-dialog.test.tsx` | New deck dialog |
| `components/decks/empty-state.test.tsx` | Empty state rendering |

### References

- **Epic definition** — [Source: _bmad-output/planning-artifacts/epics.md:370-395]
- **FR-003** — [Source: _bmad-output/planning-artifacts/epics.md:30]
- **UX-DR16** — [Source: _bmad-output/planning-artifacts/epics.md:167]
- **Card CRUD** — [Source: lib/db/card-crud.ts]
- **Deck CRUD** — [Source: lib/db/deck-crud.ts]
- **Add card form** — [Source: components/decks/add-card-form.tsx]
- **Edit dialog** — [Source: components/decks/edit-card-dialog.tsx]
- **New deck dialog** — [Source: components/decks/new-deck-dialog.tsx]

## Dev Agent Record

### Agent Model Used

Claude (Epic 1 implementation)

### Completion Notes List

Story 2.2 was implemented alongside Epic 1. All CRUD operations, dialogs, forms, and tests are complete. See existing source files in `components/decks/` and `lib/db/`.

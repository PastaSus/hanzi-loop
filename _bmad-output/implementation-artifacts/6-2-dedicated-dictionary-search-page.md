---
story_id: 6-2
story_key: 6-2-dedicated-dictionary-search-page
epic: 6
title: Dedicated Dictionary Search Page
status: done
created: 2026-05-23
modified: 2026-05-24
---

## Dev Agent Record

### Completion Notes
Story 6.2 implemented. Files created:
- `app/dictionary/page.tsx` — Dictionary search page route with DeckPickerDialog for adding cards to decks
- `components/dictionary/dictionary-search.tsx` — Search bar with 150ms debounce, handles loading/error/empty/results states
- `components/dictionary/dictionary-entry.tsx` — Single result row with character, pinyin, definition, HSK badge, and Add to Deck button
- `components/dictionary/dictionary-entry.test.tsx` — 13 tests covering all states
- `components/dictionary/dictionary-search.test.tsx` — 6 tests covering initial/loading/error/results states
- Updated `components/layout/bottom-tab-bar.tsx` — Added Dictionary tab

### File List
- app/dictionary/page.tsx (new)
- components/dictionary/dictionary-search.tsx (new)
- components/dictionary/dictionary-entry.tsx (new)
- components/dictionary/dictionary-entry.test.tsx (new)
- components/dictionary/dictionary-search.test.tsx (new)
- components/layout/bottom-tab-bar.tsx (modified)

### Change Log
- 2026-05-23: Implemented Story 6.2 — Dedicated Dictionary Search Page


# Story 6.2: Dedicated Dictionary Search Page

## Story Header

**Story ID:** 6.2
**Epic:** 6 — Content Expansion
**Key:** 6-2-dedicated-dictionary-search-page
**Status:** done
**Priority:** High

---

## User Story Statement

As a learner,
I want a dedicated Dictionary tab where I can search by character, pinyin, or English keyword,
So that I can quickly find word definitions and usage.

---

## Acceptance Criteria (BDD Format)

### Criterion 1: Real-Time Search

```gherkin
Given I am on the Dictionary page
When I type a Chinese character, pinyin (with or without tone marks), or English keyword
Then search results appear in real-time within 200ms of the last keystroke
```

**Key Details:**
- Debounce input by ~150ms before triggering search
- Pinyin input should match regardless of tone marks (e.g., "ni hao" and "nǐ hǎo")

### Criterion 2: Result Display

```gherkin
Given search results are displayed
When I view a result
Then it shows: character, pinyin with tone marks, English definition, and HSK level badge (1-6 or "Unlisted")
```

### Criterion 3: Add to Deck

```gherkin
Given I find a word in the dictionary
When it is part of the HSK vocabulary
Then I can tap "Add to Custom Deck" to create an SRS card from that word
```

---

## Dev Notes

### Files to Create/Modify

**`app/dictionary/page.tsx`** — Dictionary search page route
- Search input with debounce
- Results list with HSK level badges
- "Add to deck" action for HSK-tagged entries

**`components/dictionary/dictionary-search.tsx`** — Search bar + results list
- State: query string, results array, loading state, empty state
- Debounced search via `useDictionary` hook

**`components/dictionary/dictionary-entry.tsx`** — Single result display
- Character (32-48px), pinyin with tone-colored marks, definition, HSK badge
- "Add to Deck" button (only for HSK-tagged words)

**`hooks/use-dictionary.ts`** — Dictionary context provider + consumer
- Wraps CEDICT index access in React Context
- Provides: `searchDictionary(query)`, `addToDeck(entry)`, inline lookup state

### UI States
- **Loading**: Skeleton while CEDICT index loads (first access only)
- **Empty initial**: "Search for any Chinese word" placeholder
- **No results**: "No results for [query]. Try a different spelling or keyword."
- **Results**: Scrollable list with character, pinyin, definition, HSK badge
- **Error**: "Dictionary data failed to load. Please restart the app." + retry button

---

### Review Findings

#### Decision Needed

- [x] [Review][Decision] **Non-HSK entries silently discarded** — `handleAddToDeck` returns early when `!entry.hskLevel` with zero user feedback. Should non-HSK entries be addable to decks? If not, should there be a tooltip/toast? [`app/dictionary/page.tsx:17`]
- [x] [Review][Decision] **AC#2 violation: displays numeric pinyin instead of tone marks** — Code uses `entry.pinyinNumeric || entry.pinyin`, showing "ni3 hao3" instead of "nǐ hǎo". Tests confirm numeric is expected. Which format should display? [`components/dictionary/dictionary-entry.tsx:42`]

#### Patches

- [x] [Review][Patch] **Unused import `ToneIndicator`** — Remove unused import [`components/dictionary/dictionary-entry.tsx:3`]
- [x] [Review][Patch] **Optimistic "Added" state never rolled back** — Button shows "✓ Added" permanently if dialog is canceled or card creation fails. Move `setAdded(true)` to after successful `createCard`. [`components/dictionary/dictionary-entry.tsx:22-25`]
- [ ] [Review][Patch] **`async` on synchronous `handleAddToDeck`** — Remove `async` keyword [`app/dictionary/page.tsx:16`]
- [ ] [Review][Patch] **DeckPickerDialog stale state write after unmount** — Add mounted ref guard in `useEffect` [`app/dictionary/page.tsx:74-81`]
- [ ] [Review][Patch] **DeckPickerDialog silent load failure** — Surface error to user instead of silent `.catch` [`app/dictionary/page.tsx:78-80`]
- [ ] [Review][Patch] **DeckPickerDialog silent create failure** — Show toast or inline error on `createDeck` failure [`app/dictionary/page.tsx:89`]
- [ ] [Review][Patch] **Error banner hidden until user types** — `showLoadError` is gated on non-empty query; load failures invisible on page load [`components/dictionary/dictionary-search.tsx:74`]
- [ ] [Review][Patch] **DeckPickerDialog lacks keyboard dismiss** — Add Escape key handler and `role="dialog"` / `aria-modal` [`app/dictionary/page.tsx:94`]
- [ ] [Review][Patch] **Search input lacks `maxLength`** — No cap on paste of very long strings [`components/dictionary/dictionary-search.tsx`]
- [ ] [Review][Patch] **No HTTP error response handling test** — Tests only cover network errors, not 404/500 [`components/dictionary/dictionary-search.test.tsx`]
- [ ] [Review][Patch] **DeckPickerDialog no empty-state message** — Shows blank scroll area when no decks exist [`app/dictionary/page.tsx:106-117`]
- [ ] [Review][Patch] **Orphaned deck if dialog closed during in-flight creation** — Deck created but no card added if backdrop clicked during `createDeck` [`app/dictionary/page.tsx:83-91`]
- [ ] [Review][Patch] **Weak list key uses index** — Use stable key like `${entry.simplified}-${entry.pinyin}` [`components/dictionary/dictionary-search.tsx:119-121`]

---

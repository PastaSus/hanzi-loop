---
story_id: 6-2
story_key: 6-2-dedicated-dictionary-search-page
epic: 6
title: Dedicated Dictionary Search Page
status: ready-for-dev
created: 2026-05-23
modified: 2026-05-23
---

# Story 6.2: Dedicated Dictionary Search Page

## Story Header

**Story ID:** 6.2
**Epic:** 6 — Content Expansion
**Key:** 6-2-dedicated-dictionary-search-page
**Status:** ready-for-dev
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

---
story_id: 6-3
story_key: 6-3-inline-tap-to-lookup
epic: 6
title: Inline Tap-to-Lookup
status: ready-for-dev
created: 2026-05-23
modified: 2026-05-23
---

# Story 6.3: Inline Tap-to-Lookup

## Story Header

**Story ID:** 6.3
**Epic:** 6 — Content Expansion
**Key:** 6-3-inline-tap-to-lookup
**Status:** ready-for-dev
**Priority:** High

---

## User Story Statement

As a learner,
I want to tap any Chinese word in review cards, grammar lessons, conversation dialogues, or reading passages to see a dictionary popup,
So that I never have to leave my current view to look up a word.

---

## Acceptance Criteria (BDD Format)

### Criterion 1: Tap-to-Define

```gherkin
Given I am viewing any Chinese text (flashcard front/back, grammar sentence, conversation dialogue, reading passage)
When I tap a Chinese character sequence
Then the longest CEDICT match is looked up (e.g., tapping 我们 shows 我们, not 我)
And a popup appears within 100ms showing the dictionary entry (character, pinyin, definition, HSK level)
```

### Criterion 2: Popup Dismissal

```gherkin
Given an inline lookup popup is displayed
When I tap outside the popup or tap the close button
Then the popup dismisses
```

### Criterion 3: Word Boundary Awareness

```gherkin
Given I am in a reading passage
When text is selected
Then word boundaries are respected (not individual characters where multi-character words exist)
```

---

## Dev Notes

### Files to Create/Modify

**`components/dictionary/inline-lookup.tsx`** — The popup component
- Renders as a floating overlay positioned near tapped text
- Content: character (large), pinyin with tone-colored marks, definition, HSK badge
- Animates in (< 100ms), dismissible via close button or outside tap
- Viewport-aware: renders above or below tapped word to stay visible

**`hooks/use-dictionary.ts`** — (extends from 6-2)
- On tap, resolve longest CEDICT match from the tapped character sequence
- Provide `showLookup(entry)` and `hideLookup()` state
- Popup visibility state managed at `DictionaryProvider` level

### Integration Points
- **Flashcard** (`components/review/flashcard.tsx`) — wrap Chinese text with tap handler
- **Grammar lesson viewer** — wrap example sentence text
- **Conversation dialogue** — wrap dialogue lines
- **Reading passage viewer** — wrap passage body text (Story 8.1)

### Performance
- Lookup resolution + popup render: < 100ms from tap to visible popup

### Accessibility
- ARIA live region announces popup content
- Popup is focusable and dismissable via Escape key

---

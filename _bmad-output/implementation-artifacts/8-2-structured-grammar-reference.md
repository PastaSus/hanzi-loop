---
story_id: 8-2
story_key: 8-2-structured-grammar-reference
epic: 8
title: Structured Grammar Reference
status: ready-for-dev
created: 2026-05-23
modified: 2026-05-23
---

# Story 8.2: Structured Grammar Reference

## Story Header

**Story ID:** 8.2
**Epic:** 8 — Reference & Reading
**Key:** 8-2-structured-grammar-reference
**Status:** ready-for-dev
**Priority:** High

---

## User Story Statement

As a learner,
I want to browse a complete grammar reference organized by HSK level,
So that I can quickly look up grammar patterns and study their usage.

---

## Acceptance Criteria (BDD Format)

### Criterion 1: Browse by Level

```gherkin
Given I open the Grammar Reference page
When the page loads
Then grammar points are grouped by HSK level (1-6)
And each level has at least 10 grammar points at launch
And I can search by grammar pattern name or keywords
```

### Criterion 2: Detail View

```gherkin
Given I select a grammar point
When the detail view loads
Then I see: pattern name, explanation, usage rules, and 2-4 example sentences
And each example sentence uses the Phase 1 word-by-word breakdown component (character, pinyin, translation, grammatical role)
```

### Criterion 3: Add to Review

```gherkin
Given I study a grammar point
When I tap "Add to Review"
Then a companion SRS card is created (same mechanism as Phase 1 FR-053)
And the card shows the grammar pattern on front and explanation + breakdown on back
```

---

## Dev Notes

### Files to Create/Modify

**`app/grammar/reference/page.tsx`** — Grammar reference browse
- Grouped by HSK level 1-6
- Search bar for pattern name or keywords
- Each level section shows 10+ grammar point titles + brief description

**Data:** Reuse Phase 1 `GrammarLessonViewer` component for word-by-word breakdown
- Grammar point detail page reuses the same `grammar-lesson-viewer.tsx` component
- "Add to Review" button creates companion SRS cards (same as Phase 1 FR-053)

**`lib/data/grammar/`** — Grammar reference data files
- One file per HSK level: `hsk1.json`, `hsk2.json`, ... `hsk6.json`
- Each file contains 10+ grammar point objects
```typescript
interface GrammarPoint {
  id: string
  pattern: string
  explanation: string
  usageRules: string
  level: 1 | 2 | 3 | 4 | 5 | 6
  examples: {
    sentence: string
    breakdown: { character: string, pinyin: string, translation: string, role: string }[]
  }[]
}
```

### UI States
- **Browse**: HSK level accordion, search bar at top
- **Search results**: Filtered list showing matching grammar points across all levels
- **Detail**: Pattern + explanation + example sentences with breakdown (reuses Phase 1 component)
- **Empty search**: "No grammar points matching [query]. Try a different keyword."
- **Add to Review**: Subtle "Grammar card created" toast

---

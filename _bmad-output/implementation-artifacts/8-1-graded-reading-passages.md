---
story_id: 8-1
story_key: 8-1-graded-reading-passages
epic: 8
title: Graded Reading Passages
status: ready-for-dev
created: 2026-05-23
modified: 2026-05-23
---

# Story 8.1: Graded Reading Passages

## Story Header

**Story ID:** 8.1
**Epic:** 8 — Reference & Reading
**Key:** 8-1-graded-reading-passages
**Status:** ready-for-dev
**Priority:** High

---

## User Story Statement

As a learner,
I want to read short Chinese passages written to my HSK level with inline dictionary lookup,
So that I practice reading comprehension with appropriate-level material.

---

## Acceptance Criteria (BDD Format)

### Criterion 1: Passage Browser

```gherkin
Given I open the Reading page
When the page loads
Then I see a list of available passages grouped by HSK level (1-6)
And each level has at least 5 passages at launch
```

### Criterion 2: Passage Viewer

```gherkin
Given I select a passage
When the passage viewer loads
Then the title, body text, word count, and HSK level are displayed
And all words are within the target HSK level vocabulary (or lower-level words for reinforcement)
And words at the passage's target HSK level are subtly highlighted
```

### Criterion 3: Inline Lookup Integration

```gherkin
Given I am reading a passage
When I tap any Chinese word
Then the inline lookup popup (Story 6.3) shows the dictionary entry
```

### Criterion 4: Comprehension Questions

```gherkin
Given I finish reading a passage
When I scroll to the bottom
Then 3-5 comprehension questions (multiple choice) are displayed
```

### Criterion 5: Progress & Save

```gherkin
Given I answer the comprehension questions
When I submit my answers
Then my score is shown and progress is persisted to passageProgress IndexedDB table
And I can tap "Save to Review" to generate SRS cards from the passage's vocabulary
```

### Criterion 6: Data Loading

```gherkin
Given passage data is stored
When passages are loaded
Then they are read from bundled JSON files (data/passages/hsk*.json) — no network request
```

---

## Dev Notes

### Files to Create/Modify

**`app/reading/page.tsx`** — Passage list by level
**`app/reading/[id]/page.tsx`** — Passage reader + quiz

**`components/reading/passage-viewer.tsx`** — Passage renderer
- Title, body text (styled paragraphs), word count, HSK level badge
- Target-level vocabulary highlighted subtly
- Inline lookup integration (Story 6.3) on all Chinese text

**`components/reading/comprehension-quiz.tsx`** — 3-5 MCQs
- Displayed after passage content
- Scored on submit
- Results: correct count + percentage

**`hooks/use-reading.ts`** — Passage progress + inline lookup
- Tracks: passageId, completed, comprehension score, saved vocabulary
- Integration with DictionaryProvider for inline lookup

**`lib/data/passages/`** — Passage JSON files
- One file per HSK level: `hsk1.json`, `hsk2.json`, ... `hsk6.json`
- Each file contains 5+ passage objects
```typescript
interface Passage {
  id: string
  title: string
  body: string
  level: 1 | 2 | 3 | 4 | 5 | 6
  wordCount: number
  comprehensionQuestions: {
    id: string
    question: string
    options: string[]
    correctIndex: number
  }[]
}
```

### New Dexie.js Table
- `passageProgress`: `{ passageId, completed, comprehensionScore, savedWords[] }`

### UI States
- **Loading**: Skeleton cards for passage list
- **Passage list**: Grouped by HSK level, expandable sections
- **Passage reading**: Full text with highlights, scrollable
- **Quiz**: MCQ section below passage
- **Complete**: Score + "Save to Review" action
- **Empty level**: "Passages coming soon for this level."

---

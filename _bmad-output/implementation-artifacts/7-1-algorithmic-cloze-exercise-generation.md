---
story_id: 7-1
story_key: 7-1-algorithmic-cloze-exercise-generation
epic: 7
title: Algorithmic Cloze Exercise Generation
status: review
created: 2026-05-23
modified: 2026-05-24
---

# Story 7.1: Algorithmic Cloze Exercise Generation

## Story Header

**Story ID:** 7.1
**Epic:** 7 — Active Recall Modes
**Key:** 7-1-algorithmic-cloze-exercise-generation
**Status:** ready-for-dev
**Priority:** High

---

## User Story Statement

As a learner,
I want to practice filling in blanked words from sentences I've already seen,
So that I strengthen active recall of vocabulary in context.

---

## Acceptance Criteria (BDD Format)

### Criterion 1: Cloze Sentence Generation

```gherkin
Given I have existing sentence content (card example sentences, grammar examples, conversation dialogues)
When I start a cloze exercise session
Then sentences are algorithmically scanned and 1-3 words are blanked per sentence
And blanked words are shown as "____" (character recall mode) or pinyin hint (tone/character mapping mode)
```

### Criterion 2: Answer Interaction

```gherkin
Given a cloze exercise is displayed
When I respond
Then I can either select the correct word from 4 multiple-choice options or type the answer
And the correct answer is revealed after I submit or tap "Show Answer"
```

### Criterion 3: Result Logging

```gherkin
Given I complete a cloze exercise
When the answer is logged
Then the result is saved to clozeResults IndexedDB table with: sentence, blanked word, correct/incorrect, and timestamp
And incorrect responses are flagged for spaced repetition review
```

### Criterion 4: Performance

```gherkin
Given cloze generation is invoked
When sentences are analyzed
Then the generation completes in < 100ms (algorithmic from in-memory content)
```

---

## Dev Notes

### Files to Create/Modify

**`lib/exercises/cloze.ts`** — Cloze generation engine
- Function: `generateClozeSentence(sentence: string): ClozeExercise`
- Scans sentence content, picks blankable words (skip particles, choose content words)
- Returns sentence with blank positions + correct answers + distractors

**`components/exercises/cloze-exercise.tsx`** — Cloze UI
- Sentence display with blank markers
- 4-choice selection or text input
- Correct/incorrect feedback with animation
- "Show Answer" fallback

**`hooks/use-cloze.ts`** — Cloze session state
- Sources sentences from: card examples, grammar examples, conversation dialogues
- Batch generation: pre-generate a session batch (e.g., 10 sentences)
- Tracks: current index, answers, score, session state

**`app/cloze/page.tsx`** — Cloze exercise route

### New Dexie.js Table
- `clozeResults`: `{ sentence, blankedWord, correct, timestamp }`

### UI States
- **Session start**: "Ready for cloze practice? You have X sentences available."
- **Active**: Sentence with blank, answer options, progress (X of Y)
- **Correct**: Green feedback, next sentence
- **Incorrect**: Red feedback, show correct answer, "Will review later" note
- **Complete**: Score summary, XP earned
- **Empty**: "Complete more reviews to unlock cloze exercises." (need sentence content)

### NFR
- NFR-042: Generation < 100ms

---

## Tasks/Subtasks

- [x] Create `types/cloze.ts` — Cloze type definitions (ClozeResult, ClozeExercise, ClozeSessionState, ClozeMode)
- [x] Add `clozeResult` table to Dexie.js schema (version 8)
- [x] Implement `lib/exercises/cloze.ts` — Cloze generation engine
  - [x] Tokenize Chinese sentences using CEDICT prefix trie (when loaded) or character-level fallback
  - [x] Filter out particles/function words
  - [x] Blank 1-2 content words per sentence
  - [x] Generate 4 multiple-choice options (1 correct + 3 distractors)
  - [x] Generate pinyin hints for pinyin mode
  - [x] Batch generation for session (10 exercises)
- [x] Implement `lib/db/cloze-crud.ts` — CRUD for cloze results
  - [x] `collectSentences()` — aggregate from card examples, grammar lessons, conversation dialogues
  - [x] `saveClozeResult()` — persist results to IndexedDB
  - [x] `getClozeHistory()` — retrieve all results
- [x] Implement `hooks/use-cloze.ts` — Cloze session state machine (useReducer)
  - [x] States: loading → setup → active → complete
  - [x] Track answers, score, progress
  - [x] Persist results on finish
- [x] Implement `components/exercises/cloze-exercise.tsx` — Cloze UI
  - [x] Sentence display with blank markers
  - [x] 4-choice MC selection
  - [x] Correct/incorrect feedback
  - [x] "Show Answer" fallback
- [x] Implement `app/cloze/page.tsx` — Cloze exercise route
  - [x] Loading state
  - [x] Setup screen with sentence count + mode selection
  - [x] Active exercise session
  - [x] Complete screen with score summary
  - [x] Empty state when no sentence content available
- [x] Add Cloze tab to bottom navigation bar
- [x] Write tests
  - [x] `lib/exercises/cloze.test.ts` — 9 tests (generation, options, blanks, distractor, batch)
  - [x] `hooks/use-cloze.test.ts` — 8 tests (loading, start, answer, navigation, progress, score)
  - [x] `components/exercises/cloze-exercise.test.tsx` — 8 tests (render, options, interaction, feedback)
  - [x] `lib/db/cloze-crud.test.ts` — 5 tests (sentence collection, sources, dedup)
- [x] Run full test suite — 337/337 pass, no regressions
- [x] Run lint — 0 errors, 0 warnings

## Dev Agent Record

### Implementation Notes

- Cloze generation uses CEDICT prefix trie for word segmentation when available; falls back to character-level segmentation
- Particles/function words (的, 了, 吗, etc.) are excluded from blanking
- Distractors are randomly selected from other content words in the same sentence
- Pinyin hints generated via pinyin-pro library for pinyin mode
- Session batches 10 exercises at random from available sentence pool
- Hook follows same useReducer pattern as existing useMockTest hook
- Bottom tab bar updated with Cloze tab (✎ icon) between Conversation and Progress

### Files Created
- `types/cloze.ts` — Type definitions + Zod schema
- `lib/exercises/cloze.ts` — Cloze generation engine
- `lib/exercises/cloze.test.ts` — Engine tests
- `lib/db/cloze-crud.ts` — Sentence collection + result persistence
- `lib/db/cloze-crud.test.ts` — CRUD tests
- `hooks/use-cloze.ts` — Session state machine hook
- `hooks/use-cloze.test.ts` — Hook tests
- `components/exercises/cloze-exercise.tsx` — Cloze UI component
- `components/exercises/cloze-exercise.test.tsx` — Component tests
- `app/cloze/page.tsx` — Cloze exercise route

### Files Modified
- `lib/db/schema.ts` — Added clozeResult table (version 8)
- `components/layout/bottom-tab-bar.tsx` — Added Cloze tab

## Change Log

- 2026-05-24: Initial implementation — cloze generation engine, hook, UI component, route, tests (337/337 pass)

## Status

**Current Status:** review

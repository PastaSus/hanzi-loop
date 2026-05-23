---
story_id: 7-1
story_key: 7-1-algorithmic-cloze-exercise-generation
epic: 7
title: Algorithmic Cloze Exercise Generation
status: ready-for-dev
created: 2026-05-23
modified: 2026-05-23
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

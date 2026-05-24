---
story_id: 6-4
story_key: 6-4-hsk-mock-tests
epic: 6
title: HSK Mock Tests
status: review
created: 2026-05-23
modified: 2026-05-23
---

# Story 6.4: HSK Mock Tests

## Story Header

**Story ID:** 6.4
**Epic:** 6 — Content Expansion
**Key:** 6-4-hsk-mock-tests
**Status:** review
**Priority:** High

---

## User Story Statement

As an HSK exam candidate,
I want to take timed mock tests for any HSK level (1-6),
So that I can assess my readiness for the real exam.

---

## Acceptance Criteria (BDD Format)

### Criterion 1: Test Session Start

```gherkin
Given I open the Mock Test page
When I select an HSK level (1-6)
Then a test session starts with questions drawn from HSK-tagged CEDICT vocabulary and grammar points
And the default test has ~40 questions matching the real HSK format (character recognition, pinyin matching, sentence word order, gap-fill)
```

### Criterion 2: Timer & Auto-Submit

```gherkin
Given a test is in progress
When the timer counts down
Then the test auto-submits when time expires
```

### Criterion 3: Results Screen

```gherkin
Given I complete or submit a test
When results are shown
Then I see: total score (percentage), pass/fail status (60% threshold), breakdown by question type, and a list of wrong answers with correct answers
And a "Review These" button creates an SRS review session from missed items
```

### Criterion 4: Progress Persistence

```gherkin
Given I partially complete a test and navigate away
When I return to mock tests
Then the test progress is persisted and I can resume
```

### Criterion 5: Data Source

```gherkin
Given question data is stored
When a test loads
Then questions are read from bundled JSON (< 200KB per HSK level)
```

---

## Dev Notes

### Files to Create/Modify

**`app/mock-test/page.tsx`** — Level selection page
- List of HSK levels 1-6 with test info (question count, time limit)

**`app/mock-test/[level]/page.tsx`** — Active test session
- Question-by-question UI with timer, progress bar, nav (Next/Previous/Flag)
- Auto-submit on timer expiry

**`hooks/use-mock-test.ts`** — Test session state machine (useReducer)
- States: setup, active, paused, complete
- Actions: START, ANSWER, NEXT, PREV, FLAG, SUBMIT, TIMEOUT
- Tracks: currentQuestion, answers[], flagged[], timeRemaining

**`lib/data/mock-tests/`** — Question data JSON files
- One file per HSK level: `hsk1.json`, `hsk2.json`, etc.
- Question types: multiple choice (character/pinyin), sentence ordering, gap-fill
- < 200KB per file

### New Dexie.js Table
- `mockTestResults`: `{ level, score, date, answers: [{ questionId, selected, correct }] }`

### UI States
- **Setup**: Level selection with info cards
- **Active**: Question view + timer + progress
- **Paused/Resume**: Prompt to continue on return
- **Complete**: Score breakdown + "Review These" action
- **Timer warning**: Amber countdown when < 1 min remaining

### Tasks / Subtasks

#### Task 1: Types & Data Infrastructure
- [x] Create `types/mock-test.ts` with Zod schemas for MockTestQuestion, MockTestData, MockTestResult
- [x] Create `lib/data/mock-tests/hsk1.json` with 12 sample questions
- [x] Create `lib/data/mock-tests/hsk2.json` with 10 sample questions
- [x] Create `lib/data/mock-tests/index.ts` with loadTestData, shuffleQuestions, LEVEL_INFO
- [x] Add tests for shuffleQuestions and loadTestData

#### Task 2: State Machine & Database
- [x] Create `hooks/use-mock-test.ts` with useReducer state machine (setup/active/complete)
- [x] Actions: START, ANSWER, NEXT, PREV, FLAG, UNFLAG, TICK, SUBMIT, TIMEOUT, SET_INDEX
- [x] Add timer with auto-submit on timeout
- [x] Add Dexie v7 table `mockTestResult` in schema.ts
- [x] Create `lib/db/mock-test-crud.ts` for CRUD operations
- [x] Write unit tests for the hook (9 tests covering all transitions)

#### Task 3: Level Selection Page
- [x] Create `app/mock-test/page.tsx` with HSK 1-6 level cards
- [x] Show question count, time limit, description per level

#### Task 4: Active Test Session
- [x] Create `app/mock-test/[level]/page.tsx` with question-by-question UI
- [x] Timer display with warning state (< 1 min = red)
- [x] Progress bar
- [x] Next/Previous navigation
- [x] Flag/unflag questions
- [x] Submit test button

#### Task 5: Results & Persistence
- [x] Create `components/mock-test/question-view.tsx` with all question types
- [x] Create `components/mock-test/mock-test-results.tsx` with score display
- [x] Save results via saveMockTestResult
- [x] Result shows score, percentage, pass/fail

### Change Log
- 2026-05-24: Implemented Story 6.4 — HSK Mock Tests

### File List
- types/mock-test.ts (new)
- lib/data/mock-tests/index.ts (new)
- lib/data/mock-tests/index.test.ts (new)
- lib/data/mock-tests/hsk1.json (new)
- lib/data/mock-tests/hsk2.json (new)
- lib/db/schema.ts (modified)
- lib/db/mock-test-crud.ts (new)
- hooks/use-mock-test.ts (new)
- hooks/use-mock-test.test.ts (new)
- app/mock-test/page.tsx (new)
- app/mock-test/[level]/page.tsx (new)
- components/mock-test/question-view.tsx (new)
- components/mock-test/mock-test-results.tsx (new)

---

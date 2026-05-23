---
story_id: 6-5
story_key: 6-5-mock-test-results-persistence
epic: 6
title: Mock Test Results Persistence
status: ready-for-dev
created: 2026-05-23
modified: 2026-05-23
---

# Story 6.5: Mock Test Results Persistence

## Story Header

**Story ID:** 6.5
**Epic:** 6 — Content Expansion
**Key:** 6-5-mock-test-results-persistence
**Status:** ready-for-dev
**Priority:** Medium

---

## User Story Statement

As an exam candidate,
I want my mock test results saved locally,
So that I can track my progress across multiple attempts.

---

## Acceptance Criteria (BDD Format)

### Criterion 1: Result Storage

```gherkin
Given I complete a mock test
When the results screen appears
Then the result is persisted to the mockTestResults IndexedDB table with: level, score, date, and per-question answers (questionId, selected answer, correct answer)
```

### Criterion 2: History View

```gherkin
Given I have taken multiple mock tests
When I view the Progress tab
Then I can see a history of past test attempts and scores per HSK level
```

---

## Dev Notes

### Files to Modify

**`lib/db/schema.ts`** — Add `mockTestResults` table
```typescript
mockTestResults: '++id, level, score, date'
```

**Progress tab** — Add mock test history section
- Best score per HSK level
- Recent attempts (last 10)
- Score trend visualization (optional)

### Data Schema

```typescript
interface MockTestResult {
  id?: number
  level: 1 | 2 | 3 | 4 | 5 | 6
  score: number        // 0-100 percentage
  passed: boolean      // score >= 60
  date: string         // ISO 8601
  answers: {
    questionId: string
    selectedAnswer: string
    correctAnswer: string
    isCorrect: boolean
  }[]
  timeSpent: number    // seconds
}
```

---

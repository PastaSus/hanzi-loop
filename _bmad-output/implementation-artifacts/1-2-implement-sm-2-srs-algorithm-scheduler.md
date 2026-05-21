---
title: 'Implement SM-2 SRS Algorithm & Scheduler'
type: 'feature'
created: '2026-05-21'
status: 'done'
baseline_commit: '7908300f94d5e72ff398594a3fbd447c5b1e9364'
---

<frozen-after-approval reason="human-owned intent — do not modify unless human renegotiates">

## Intent

**Problem:** Cards in the HSK 1 deck always show as "due" (default interval = 0) with no algorithm to calculate optimal review intervals after the user rates their recall quality.

**Approach:** Implement the SM-2 spaced repetition algorithm as a pure function in `lib/srs/sm2.ts`, a scheduler in `lib/srs/scheduler.ts` that persists updated ReviewData after each rating, and wire it into the existing review data layer so the `getDueCards` query returns correctly paced cards.

## Boundaries & Constraints

**Always:**
- SM-2 must be a pure function — no I/O, no side effects, no DB calls
- EF minimum floor of 1.3 must be enforced
- All dates stored as ISO 8601 UTC strings
- Types must use existing `ReviewData` interface from `@/types`
- Existing `getDueCards` query must remain unchanged in signature and behavior
- The scheduler must wrap updates in `db.transaction('rw', db.reviewData, ...)`
- Tests must work in `happy-dom` (no IndexedDB) — test algorithm logic and data shape, not DB integration
- qualityHistory must append the new rating, not overwrite

**Ask First:**
- Changes to the `ReviewData` type or Zod schema
- Adding any new dependency
- Modifying the existing `getDueCards` / `getDueCardCount` functions

**Never:**
- Never implement FSRS or any alternative algorithm — SM-2 only for MVP
- Never modify `ReviewData` table schema in this story (the schema was established in 1.1)
- Never add network calls or external API dependencies

## I/O & Edge-Case Matrix

| Scenario | Input / State | Expected Output / Behavior | Error Handling |
|----------|--------------|---------------------------|----------------|
| First review (correct, q=4) | `{ef:2.5, rep:0, int:0}`, q=4 | `{ef:~2.6, rep:1, int:1}` | N/A |
| Second review (correct, q=3) | `{ef:2.6, rep:1, int:1}`, q=3 | `{ef:~2.18, rep:2, int:6}` | N/A |
| Mature card (correct, q=5) | `{ef:2.5, rep:5, int:30}`, q=5 | `{ef:~2.6, rep:6, int:75}` | N/A |
| Incorrect (q=0) | `{ef:2.5, rep:5, int:30}`, q=0 | `{ef:~1.3, rep:0, int:1}` | EF clamped to min 1.3 |
| Incorrect (q=1) | `{ef:2.5, rep:3, int:15}`, q=1 | `{ef:~1.76, rep:0, int:1}` | EF clamped to min 1.3 |
| Borderline (q=2) | `{ef:2.5, rep:2, int:6}`, q=2 | `{ef:~2.1, rep:0, int:1}` | RepetitionCount reset, interval=1, EF still >= 1.3 |
| EF erosion floor | `{ef:1.3, rep:0, int:1}`, q=0 | `{ef:1.3, rep:0, int:1}` | EF never drops below 1.3 even if formula yields lower |
| qualityHistory append | `{ef:2.5, rep:2, int:6, history:[3,4]}`, q=5 | history = `[3,4,5]` | Appends, does not replace |
</frozen-after-approval>

## Code Map

- `lib/srs/sm2.ts` -- Pure SM-2 algorithm function (NEW)
- `lib/srs/scheduler.ts` -- Persistence layer: rate a card, update ReviewData in Dexie (NEW)
- `lib/db/review-crud.ts` -- Add `rateCard(cardId, quality)` export (UPDATE)
- `lib/srs/sm2.test.ts` -- SM-2 algorithm unit tests covering all I/O matrix scenarios (NEW)

## Tasks & Acceptance

**Execution:**
- [x] `lib/srs/sm2.ts` -- Implement pure `calculateSM2(reviewData: ReviewData, quality: number): ReviewData` function per the SM-2 specification
- [x] `lib/srs/scheduler.ts` -- Implement `rateCard(cardId: string, quality: number)` that calls `calculateSM2`, updates ReviewData in Dexie, and returns the updated record
- [x] `lib/db/review-crud.ts` -- Export `rateCard` from the scheduler module for use by story 1.3's review session hook
- [x] `lib/srs/sm2.test.ts` -- Unit tests for all I/O matrix scenarios: first review, subsequent reviews, incorrect answers, EF floor clamping, qualityHistory append

**Acceptance Criteria:**
- Given a card is rated with quality >= 3, when SM-2 runs, then the interval follows: 1 day (first), 6 days (second), interval * EF (subsequent), and repetitionCount increments
- Given a card is rated with quality < 3, when SM-2 runs, then repetitionCount resets to 0, interval becomes 1, and EF is recalculated (min 1.3)
- Given review data is updated, when scheduler persists, then the new `nextReviewDate` = today + interval days, `lastReviewDate` = today, and `qualityHistory` includes the new rating
- Given the review queue query runs, when cards have been rated, then `getDueCards` returns only cards where `nextReviewDate <= today` (due) plus new cards (never rated) — this must already work from story 1.1; no change needed

## Design Notes

SM-2 formula reference (SuperMemo 2):
```
if q >= 3:
  if rep == 0: interval = 1
  if rep == 1: interval = 6
  else: interval = round(interval * EF)
  rep += 1
else:
  rep = 0
  interval = 1

EF = EF + (0.1 - (5 - q) * (0.08 + (5 - q) * 0.02))
EF = max(1.3, EF)
nextReviewDate = today + interval days
```

The `rateCard` scheduler function follows the error handling pattern from story 1.1: wrapped in try/catch, throws descriptive errors. No DB interaction in the pure function.

## Suggested Review Order

**SM-2 core algorithm**

- Pure function implementing the SuperMemo 2 formula — entry point for all scheduling logic
  [`sm2.ts:18`](../../lib/srs/sm2.ts#L18)

- Quality validation guards against NaN, float, and out-of-range values
  [`sm2.ts:22`](../../lib/srs/sm2.ts#L22)

- Interval progression: 1 → 6 → interval × EF for correct reviews
  [`sm2.ts:29`](../../lib/srs/sm2.ts#L29)

- EF update formula with 1.3 minimum floor enforcement
  [`sm2.ts:42`](../../lib/srs/sm2.ts#L42)

- Next review date computed as today + interval (local time arithmetic, UTC storage)
  [`sm2.ts:49`](../../lib/srs/sm2.ts#L49)

**Scheduler persistence**

- `rateCard` wraps SM-2 calculation in a Dexie readwrite transaction
  [`scheduler.ts:8`](../../lib/srs/scheduler.ts#L8)

- Fetches existing ReviewData by cardId, guards against missing records
  [`scheduler.ts:18`](../../lib/srs/scheduler.ts#L18)

- Persists updated SM-2 parameters, appends to qualityHistory, sets syncStatus='local'
  [`scheduler.ts:36`](../../lib/srs/scheduler.ts#L36)

- Error handling preserves original error via `cause`
  [`scheduler.ts:51`](../../lib/srs/scheduler.ts#L51)

**Public API wiring**

- Re-exports `rateCard` from scheduler module for story 1.3 consumers
  [`review-crud.ts:109`](../../lib/db/review-crud.ts#L109)

**Tests**

- 10 tests covering first review, mature cards, incorrect answers, EF floor, NaN guard, qualityHistory append
  [`sm2.test.ts:14`](../../lib/srs/sm2.test.ts#L14)

## Verification

**Commands:**
- `npm test lib/srs/sm2.test.ts` -- expected: all 7+ I/O scenario tests pass
- `npm test` -- expected: all existing tests still pass (no regressions)
- `npm run lint` -- expected: no new lint errors

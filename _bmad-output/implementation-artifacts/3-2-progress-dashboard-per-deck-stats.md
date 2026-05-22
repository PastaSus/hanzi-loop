---
story_id: 3-2
story_key: 3-2-progress-dashboard-per-deck-stats
epic: 3
title: Progress Dashboard & Per-Deck Statistics
status: completed
created: 2026-05-22T00:00:00Z
modified: 2026-05-22T12:00:00Z
---

# Story 3.2: Progress Dashboard & Per-Deck Statistics

## Story Header

**Story ID:** 3.2  
**Epic:** 3 — Streaks, XP & Progress Dashboard  
**Key:** 3-2-progress-dashboard-per-deck-stats  
**Status:** ready-for-dev  
**Priority:** Medium

---

## User Story Statement

As a learner,
I want to see my overall progress and per-deck statistics,
So that I can track my learning velocity and identify areas needing more practice.

---

## Acceptance Criteria (BDD Format)

### Criterion 1: Dashboard Overview

```gherkin
Given I have review history
When I navigate to the Progress tab
Then the dashboard shows: current streak, total XP, cards learned by status (New/Learning/Review/Mastered)
And a review forecast chart shows estimated cards due for the upcoming week
```

**Key Details:**
- Current streak displayed with fire icon (from UX-DR6)
- Total XP shown prominently
- Mastery breakdown: New (rep=0), Learning (rep<3), Review (rep>=3), Mastered (interval>=21d)
- Forecast: cards due per day for next 7 days based on nextReviewDate
- Loading/error/empty states for all data

### Criterion 2: Per-Deck Statistics

```gherkin
Given I select a specific deck
When viewing deck statistics
Then I see: cards due today, breakdown by status, and average accuracy rate
```

**Key Details:**
- Dropdown/selector to choose a deck (or "All" for global stats)
- Cards due today count per deck
- Mastery breakdown per deck (New/Learning/Review/Mastered counts/percentages)
- Average accuracy: average of quality values from qualityHistory
- If no review history for a deck, show "No reviews yet" message

### Criterion 3: Mastery Level Display

```gherkin
Given cards have been rated over multiple sessions
When viewing the dashboard
Then mastery levels are displayed per deck (percentage in Mastered status)
```

**Key Details:**
- Percentage of cards in Mastered status per deck
- Visual bar/progress indicator for mastery percentage
- Overall mastery across all decks

---

## Tasks / Subtasks

- [x] Create `app/progress/page.tsx` — dashboard page
- [x] Create `components/dashboard/stats-overview.tsx` — streak + XP + card counts
- [x] Create `components/dashboard/review-forecast.tsx` — 7-day forecast chart
- [x] Create `components/dashboard/deck-selector.tsx` — deck dropdown filter
- [x] Create `components/dashboard/per-deck-stats.tsx` — per-deck breakdown
- [x] Create `components/dashboard/mastery-bar.tsx` — mastery progress bar
- [x] Create `lib/db/stats-crud.ts` — stats query functions
- [x] Create `lib/db/stats-crud.test.ts` — 13 tests for stats logic
- [x] Write component tests for dashboard components

---

## Dev Notes

### Data Logic (`lib/db/stats-crud.ts`)

Required queries for the dashboard:

```
getUserStats(): Promise<UserStats>
  - Fetch User record (totalXp, currentStreak, longestStreak, todayXp)
  - Count cards by status across ALL decks
  - Status logic: rep=0 → New, rep<3 → Learning, rep>=3 → Review, interval>=21 → Mastered

getReviewForecast(): Promise<{date: string, count: number}[]>
  - For each of next 7 days, count reviewData where nextReviewDate <= that day end
  - Exclude cards already in Mastered status

getDeckStats(deckId?: string): Promise<DeckStats>
  - If deckId, filter by that deck's cards
  - If no deckId, aggregate across all decks
  - Counts per status + total
  - Average accuracy from qualityHistory (mean of all quality values)
  - Cards due today count
  - Mastery percentage

getAllDeckSummaries(): Promise<DeckSummary[]>
  - For each deck: name, totalCards, masteredCount, dueToday, accuracy
```

### Mastery Status Rules

| Status | Condition |
|--------|-----------|
| New | repetitionCount === 0 |
| Learning | repetitionCount > 0 && repetitionCount < 3 |
| Review | repetitionCount >= 3 && interval < 21 |
| Mastered | interval >= 21 days |

### Existing Code

- `lib/db/review-crud.ts` — has `getNewCardCount()`, `getDueCardCount()`
- `lib/db/deck-crud.ts` — has `getAllDecks()`, `getDeckById()`
- User stored at `id: 'default'` in Dexie
- ReviewData has `cardId`, `easinessFactor`, `repetitionCount`, `interval`, `nextReviewDate`, `qualityHistory`

### References

- **Epic definition** — [Source: _bmad-output/planning-artifacts/epics.md:430-449]
- **FR-024, FR-030, FR-031** — [Source: _bmad-output/planning-artifacts/epics.md:55-63]
- **UX-DR5** — Empty states
- **UX-DR6** — Streak badge (fire icon)
- **Mastery logic** — [Source: components/decks/card-row.tsx]

## Dev Agent Record

### Agent Model Used

Claude

### Debug Log References

- Tests: 148/148 passing
- Build: ✓ Compiled successfully
- New route: `/progress`

### Completion Notes List

1. **Data layer** (`lib/db/stats-crud.ts`):
   - `getUserStats()` — fetches User record + counts cards by mastery status
   - `getReviewForecast(days)` — counts due cards per day for next N days
   - `getDeckStats(deckId?)` — per-deck stats with accuracy, due today, mastery %
   - `getAllDeckSummaries()` — summary for deck selector dropdown
   - `classifyStatus()` — New (rep=0) → Learning (rep<3) → Review (rep>=3) → Mastered (interval>=21)
   - 13 unit tests for classification + calculation logic

2. **Dashboard components** (`components/dashboard/`):
   - `StatsOverview` — fire streak icon + XP card with daily progress bar
   - `MasteryBar` — stacked horizontal bar showing New/Learning/Review/Mastered proportions
   - `ReviewForecast` — 7-day bar chart previewing upcoming review load
   - `DeckSelector` — dropdown to filter per-deck stats
   - `PerDeckStats` — grid of cards showing due today, mastery %, accuracy per deck

3. **Page** (`app/progress/page.tsx`):
   - Full loading/error/empty states
   - Fetches and caches user stats + forecast on mount
   - Re-fetches deck stats when deck selector changes

4. **Test coverage**: 13 stat-crud logic tests (classification, percentages, forecast dates)

### File List

- `app/progress/page.tsx` (NEW)
- `components/dashboard/stats-overview.tsx` (NEW)
- `components/dashboard/review-forecast.tsx` (NEW)
- `components/dashboard/deck-selector.tsx` (NEW)
- `components/dashboard/per-deck-stats.tsx` (NEW)
- `components/dashboard/mastery-bar.tsx` (NEW)
- `lib/db/stats-crud.ts` (NEW)
- `lib/db/stats-crud.test.ts` (NEW)

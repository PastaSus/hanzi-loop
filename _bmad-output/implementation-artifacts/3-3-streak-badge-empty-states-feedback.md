---
story_id: 3-3
story_key: 3-3-streak-badge-empty-states-feedback
epic: 3
title: Streak Badge, Empty States & Feedback Patterns
status: completed
created: 2026-05-22T00:00:00Z
modified: 2026-05-22T12:00:00Z
---

# Story 3.3: Streak Badge, Empty States & Feedback Patterns

## Story Header

**Story ID:** 3.3  
**Epic:** 3 — Streaks, XP & Progress Dashboard  
**Key:** 3-3-streak-badge-empty-states-feedback  
**Status:** ready-for-dev  
**Priority:** Medium

---

## User Story Statement

As a learner,
I want to see my streak prominently and receive encouraging feedback,
So that I feel rewarded for my progress and never see a dead end.

---

## Acceptance Criteria (BDD Format)

### Criterion 1: Streak Badge in Header

```gherkin
Given I have an active streak
When viewing any page
Then a streak badge in the header shows a fire icon and current streak count
```

**Key Details:**
- Fire icon (🔥) + streak count displayed in the top navigation bar
- Reads user's `currentStreak` from IndexedDB
- Shows "0" when no streak (or hides badge)
- Updates reactively when streak changes

### Criterion 2: Review Page Empty State

```gherkin
Given all cards are reviewed for the day
When I open the review page
Then a warm "No cards due" message is displayed
And a "Come back tomorrow" message with next review time
```

**Key Details:**
- Replace the `null` return when `currentCard` is null with a warm empty state
- Show encouraging message with "Come back tomorrow" text
- Display the next card's due time (earliest nextReviewDate)

### Criterion 3: Deck Empty State (Already Done)

```gherkin
Given a deck has no cards
When I open it
Then an encouraging empty state with "+" button to add the first card
```
**Note:** Already implemented in `components/decks/empty-state.tsx` — covered by Epic 2.

### Criterion 4: XP Toast

```gherkin
Given I earn XP during a session
When XP is awarded
Then a subtle toast appears (top-right, 2s auto-dismiss) showing amount earned
```

**Key Details:**
- Toast appears in top-right corner
- Shows "+X XP" with a green highlight
- Auto-dismisses after 2 seconds
- No blocking — toast overlays content
- Accessible with aria-live="polite"

### Criterion 5: Streak Milestone Celebration

```gherkin
Given I reach a 7-day streak milestone
When the streak updates
Then a full-screen celebration animation is shown
```

**Key Details:**
- Celebration triggers at streak values: 7, 14, 21, 28, etc. (multiples of 7)
- Full-screen overlay with "🎉 7-Day Streak!" message
- Auto-dismisses after 3 seconds or on tap
- Background confetti/stars animation
- Only shows once per milestone (check if already celebrated)

---

## Tasks / Subtasks

- [x] Create `components/layout/streak-badge.tsx` — streak badge component
- [x] Create `components/ui/toast.tsx` — toast notification component + context
- [x] Create `components/ui/streak-celebration.tsx` — milestone celebration overlay
- [x] Update `app/layout-client.tsx` — add streak badge + toast provider
- [x] Update `app/review/page.tsx` — add empty state + trigger toast on session complete
- [x] Add CSS animations (slide-in, fade-in, bounce-in, float-up)
- [x] Update `_bmad-output/planning-artifacts/epics.md` — mark completed

---

## Dev Notes

### Architecture

```
Toast System:
  ToastContext (React Context) → wraps app in layout-client
  useToast() hook → dispatch from review page on session complete
  <ToastContainer /> → fixed position top-right, renders active toasts

Streak Badge:
  Fetches user.currentStreak from IndexedDB
  Re-renders on navigation (useEffect on mount + pathname)
  Displayed in nav bar next to nav links

Celebration:
  Triggered when streak is a multiple of 7 AND > 0
  Store `lastCelebratedMilestone` in User settings or check if user already has this streak value
  Full-screen overlay with CSS animations
```

### References

- **Epic definition** — [Source: _bmad-output/planning-artifacts/epics.md:452-479]
- **UX-DR6** — Streak badge (fire icon + streak count, visible in header)
- **UX-DR19** — Feedback patterns: XP toast, streak celebration, gentle errors
- **Layout** — [Source: app/layout-client.tsx]
- **Review page** — [Source: app/review/page.tsx]

## Dev Agent Record

---
story_id: 4-1
story_key: 4-1-bottom-tab-navigation-dark-mode-toggle
epic: 4
title: Bottom Tab Navigation & Dark Mode Toggle
status: completed
created: 2026-05-22T00:00:00Z
modified: 2026-05-22T12:00:00Z
---

# Story 4.1: Bottom Tab Navigation & Dark Mode Toggle

## Story Header

**Story ID:** 4.1  
**Epic:** 4 — Navigation, Settings, PWA & Polish  
**Key:** 4-1-bottom-tab-navigation-dark-mode-toggle  
**Status:** done  

---

## User Story Statement

As a learner,
I want to navigate between Review, Decks, Progress, and Settings via a bottom tab bar and toggle between light and dark themes,
So that I can quickly access any part of the app and study comfortably in any lighting.

---

## Acceptance Criteria (BDD Format)

### Criterion 1: Bottom Tab Bar with Four Tabs

```gherkin
Given the app is loaded
When I view any page
Then a bottom tab bar shows four tabs: Review (default), Decks, Progress, Settings
And the active tab is visually highlighted with the red accent color
```

### Criterion 2: Client-Side Navigation

```gherkin
Given I tap a tab
When the corresponding page loads
Then the page content matches the selected tab
And the app does not reload (client-side navigation)
```

### Criterion 3: Dark Mode Toggle

```gherkin
Given a theme toggle is available in the header
When I toggle it
Then the app switches between Paper Cream light mode (#F5F2EB bg) and Ink Black dark mode (#0D0D0D bg)
And the preference is persisted via IndexedDB
```

---

## Tasks / Subtasks

- [x] Create `components/layout/bottom-tab-bar.tsx` — fixed bottom nav with 4 tabs
- [x] Create `app/review/page.tsx` — Review tab page
- [x] Create `app/decks/page.tsx` — Decks tab page  
- [x] Create `app/progress/page.tsx` — Progress tab page
- [x] Create `app/settings/page.tsx` — Settings tab page (stub)
- [x] Wire bottom tab bar into `app/layout-client.tsx`
- [x] Create `components/layout/theme-toggle.tsx` — moon/sun toggle button
- [x] Implement theme state in `RootLayoutClient` — load from IndexedDB, toggle, persist
- [x] Add dark mode CSS variants in `app/globals.css`
- [x] Add `theme` field to `UserSettings` type and Zod schema
- [x] Add content area padding (`pb-20`) to avoid tab bar overlap
- [x] Hide tab bar and header during onboarding flow

---

## Dev Notes

### Implementation Summary

**Bottom tab bar** (`components/layout/bottom-tab-bar.tsx`):
- Fixed to bottom of viewport with `fixed bottom-0 z-50`
- Uses `next/link` for client-side navigation
- Active tab highlighted with vermillion accent color
- Four tabs: Review, Decks, Progress, Settings
- 48px minimum tap targets for accessibility
- Hidden during onboarding (`pathname.startsWith('/onboarding')`)
- `safe-area-bottom` class for mobile notch support
- Dark mode variants throughout

**Dark mode toggle** (`components/layout/theme-toggle.tsx`):
- Moon/sun emoji toggle button
- Receives `theme` and `onToggle` props from layout
- Applied via `document.documentElement.classList.toggle('dark', ...)`
- Persisted to IndexedDB `user.settings.theme` on toggle
- Loaded from IndexedDB on app init
- Loading guard prevents theme flash on first render

### Files Created
- `components/layout/bottom-tab-bar.tsx` (NEW)
- `components/layout/theme-toggle.tsx` (NEW)
- `app/review/page.tsx` (NEW)
- `app/decks/page.tsx` (NEW)
- `app/progress/page.tsx` (NEW)
- `app/settings/page.tsx` (NEW — stub)

### Files Modified
- `app/layout-client.tsx` — wired BottomTabBar, ThemeToggle, theme state, loading guard
- `app/globals.css` — added dark mode variants
- `types/index.ts` — added `theme` field to UserSettings
- `lib/db/onboarding.ts` — theme field in completeOnboarding

---
story_id: 4-2
story_key: 4-2-settings-page-data-export
epic: 4
title: Settings Page with Data Export
status: ready-for-dev
created: 2026-05-22T00:00:00Z
modified: 2026-05-22T12:00:00Z
---

# Story 4.2: Settings Page with Data Export

## Story Header

**Story ID:** 4.2  
**Epic:** 4 — Navigation, Settings, PWA & Polish  
**Key:** 4-2-settings-page-data-export  
**Status:** ready-for-dev  

---

## User Story Statement

As a learner,
I want to configure my daily goal, view my data, and export it,
So that I have control over my learning preferences and can back up my progress.

---

## Acceptance Criteria (BDD Format)

### Criterion 1: Daily XP Goal with +/- Controls

```gherkin
Given I tap the Settings tab
When the settings page opens
Then I see options: daily XP goal (with +/- controls), theme toggle, and export section
```

### Criterion 2: JSON & CSV Export

```gherkin
Given I tap Export
When I choose JSON or CSV format
Then all user data (decks, cards, review history, settings) is exported as a downloadable file
And no data leaves the device without this explicit user action
```

### Criterion 3: No Account — Data Stays on Device

```gherkin
Given no account system exists
When viewing settings
Then there is no login/signup option
And a note explains data stays on device
```

### Criterion 4: Theme Toggle on Settings Page

```gherkin
Given a theme toggle is on the settings page
When I tap it
Then the app theme switches between light and dark
And the preference is persisted to IndexedDB
```

---

## Tasks / Subtasks

- [ ] Build `app/settings/page.tsx` with full settings UI
  - [ ] Daily XP goal section with +/- step controls
  - [ ] Theme toggle (light/dark switch)
  - [ ] Export section with JSON + CSV buttons
  - [ ] Data privacy note
- [ ] Create `lib/export/export.ts`
  - [ ] `exportToJson()` — gather all user data, serialize to JSON blob
  - [ ] `exportToCsv()` — transform data to CSV format per table
  - [ ] `downloadBlob()` — trigger file download in browser
  - [ ] Loader/error handling during export
- [ ] Wire theme toggle on settings page to existing theme infrastructure
- [ ] Wire daily goal update to IndexedDB (reuse `completeOnboarding` pattern)
- [ ] Test export flow end-to-end

---

## Dev Notes

### Export Data Shape (JSON)

```typescript
interface ExportPayload {
  exportedAt: string
  version: 1
  user: {
    settings: UserSettings
    totalXp: number
    currentStreak: number
    longestStreak: number
    lastPracticeDate: string | null
    streakFreezes: number
    todayXp: number
    todayDate: string
  }
  decks: Array<{
    id: string
    name: string
    description?: string
    cardCount: number
    isBuiltIn: boolean
  }>
  cards: Array<{
    id: string
    deckId: string
    character: string
    pinyin: string
    definition: string
    exampleSentence?: string
  }>
  reviewHistory: Array<{
    cardId: string
    easinessFactor: number
    repetitionCount: number
    interval: number
    nextReviewDate: string
    lastReviewDate: string | null
    qualityHistory: number[]
  }>
}
```

### CSV Export

Three CSV files in a single download approach:
- One CSV with joined card+review data (most useful for analysis)
- Headers: cardId, character, pinyin, definition, deckId, easinessFactor, repetitionCount, interval, nextReviewDate, lastReviewDate, qualityHistory

### Daily Goal Controls

- Use existing `GOAL_OPTIONS` from `lib/db/onboarding.ts` ([5, 10, 15, 20, 25, 30, 40, 50])
- +/- step buttons to increment/decrement through options
- Current value displayed with time estimate
- Persist via `db.user.update()` directly

### Theme Toggle Wiring

- Settings page receives `theme` and `onToggle` from parent layout, OR
- Settings page reads theme directly from IndexedDB and uses same pattern as layout-client
- Approach: settings page will import `db` directly and use the existing handleThemeToggle pattern

### Existing Code Patterns

- **DB access**: Direct `db.user.toArray()` / `db.user.update()` pattern
- **User type**: Already has `settings.dailyGoal`, `settings.theme`, `settings.onboardingComplete`
- **Theme toggle**: `ThemeToggle` component exists in `components/layout/theme-toggle.tsx`, reusable

### References

- **Epic definition** — [Source: _bmad-output/planning-artifacts/epics.md:512-533]
- **FR-041 (Data export)** — [Source: _bmad-output/planning-artifacts/epics.md:67]
- **FR-042 (No account)** — [Source: _bmad-output/planning-artifacts/epics.md:69]
- **UX-DR19 (Feedback patterns)** — [Source: _bmad-output/planning-artifacts/epics.md:175]
- **User type** — [Source: types/index.ts:4-23]
- **GOAL_OPTIONS** — [Source: lib/db/onboarding.ts:5]
- **Theme toggle component** — [Source: components/layout/theme-toggle.tsx]
- **Theme persistence pattern** — [Source: app/layout-client.tsx:69-82]

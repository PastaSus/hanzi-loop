---
stepsCompleted: [1, 2, 3, 4]
status: complete
completedAt: '2026-05-21'
updatedAt: '2026-05-23'
inputDocuments:
  - prds/prd-hanzi-loop-2026-05-20/prd.md
  - prds/prd-hanzi-loop-2026-05-23/prd.md (Phase 2)
  - architecture.md
  - architecture-phase2.md (Phase 2)
  - ux-design-specification.md
  - sprint-change-proposal-2026-05-22.md
---

# hanzi-loop - Epic Breakdown

## Overview

This document provides the complete epic and story breakdown for hanzi-loop, decomposing the requirements from the PRD, UX Design, and Architecture into implementable stories.

## Requirements Inventory

### Functional Requirements

FR-001: Display vocabulary cards showing Chinese character, pinyin, English translation, and example sentence.

FR-002: Support multiple card types:
- Character → Pinyin + Definition
- Pinyin → Chinese character
- Audio pronunciation (Web Speech API or CDN-hosted)

FR-003: User can create custom decks and add/edit/delete cards (min: character + pinyin + definition, max 5,000 cards per deck).

FR-004: Pre-loaded HSK Level 1 deck (150-200 characters) included in MVP.

FR-010: Implement SM-2 algorithm for optimal review scheduling.

FR-011: Each card stores: Easiness Factor (EF, min 1.3), Repetition count (n), Next review date (interval), Quality rating history.

FR-012: Quality rating scale (0-5):
- 0: Complete blackout
- 1-2: Incorrect, remembered upon reveal
- 3: Correct with difficulty
- 4: Correct after hesitation
- 5: Perfect recall

FR-013: Review queue shows due cards first, then new cards (configurable limit).

FR-020: Track consecutive days of practice (streak counter).

FR-021: Streak freeze — users can miss 1 day without losing streak.

FR-022: XP system: Earn XP for completing reviews, learning new cards, and hitting daily goals.

FR-023: Daily goal configurable (default: 20 XP/day, ~5-10 min).

FR-024: Visual progress indicators:
- Mastery level per deck (New → Learning → Review → Mastered)
- Total characters learned
- Current streak

FR-030: Dashboard showing: current streak, total XP, cards learned (by status), review forecast (upcoming week), time spent today.

FR-031: Per-deck statistics: cards due today, cards new/learning/review/mastered, average accuracy rate.

FR-040: All data stored locally via IndexedDB: user progress (streak, XP, settings), card review history, custom decks and cards.

FR-041: Export functionality: JSON/CSV export of all user data.

FR-042: No account required — data stays on device.

FR-050: Display grammar lessons showing a grammar pattern with explanation, example sentences, and usage notes.

FR-051: Each example sentence in a grammar lesson shows a word-by-word breakdown (character, pinyin, translation, grammatical role).

FR-052: Grammar patterns are tagged to HSK levels and can be filtered by level.

FR-053: Completed grammar lessons generate companion review cards that appear in the SRS review queue with a "Grammar" badge.

FR-060: Pre-written conversation scenarios with multi-turn dialogue between 2+ speakers (5-15 exchanges per scenario).

FR-061: Each dialogue line shows speaker name, Chinese text, pinyin, and English translation, with audio playback.

FR-062: Role-play mode — user takes one speaker's role, prompted to recall/type their lines, then rates accuracy (Perfect / Good / Missed).

FR-063: New vocabulary encountered in conversations can be optionally added to a "Conversation Vocabulary" deck for SRS review.

FR-064: Conversation scenarios are scorable — XP awarded for completion and role-play accuracy.

### Non-Functional Requirements

NFR-001: App loads in < 3 seconds on 3G.

NFR-002: Card flip animation < 100ms.

NFR-003: SRS calculation completes in < 50ms per review session (up to 50 cards).

NFR-010: WCAG 2.1 AA compliance for core flows.

NFR-011: Screen reader support for card content.

NFR-012: Keyboard navigation for review flow.

NFR-020: No data leaves device without explicit user action (export).

NFR-021: No tracking or analytics in MVP.

NFR-022: No third-party data sharing.

NFR-030: Chrome, Firefox, Safari, Edge (latest 2 versions).

NFR-031: Mobile: iOS Safari, Chrome Android.

### Additional Requirements (Architecture)

- Install Dexie.js dependency for IndexedDB access.
- Create `lib/db/schema.ts` with Dexie.js table definitions for Deck, Card, ReviewData, User.
- Implement Zod schemas for all entities — type-safe runtime validation.
- Include `createdAt`, `updatedAt`, `syncStatus` fields in all schema tables (future sync prep).
- State management via React Context + useReducer (no extra dependencies).
- Feature-based folder structure: `components/review/`, `components/decks/`, `components/dashboard/`, `components/ui/`, `components/layout/`, `lib/db/`, `lib/srs/`, `lib/gamification/`, `hooks/`, `types/`.
- Tailwind v4 + custom design tokens with `darkMode: 'class'` toggle.
- CSS transitions for card flip animation (target: < 100ms).
- Install and configure @serwist/next for PWA / service worker static asset caching.
- Vitest + React Testing Library for unit/component tests.
- Next.js App Router (file-based routing, already configured).
- Custom SM-2 algorithm implementation in `lib/srs/sm2.ts`.
- Due card scheduler logic in `lib/srs/scheduler.ts`.
- Streak calculation logic in `lib/gamification/streak.ts`.
- XP system logic in `lib/gamification/xp.ts`.
- Review session state machine via `hooks/use-review-session.ts`.
- Deck data hooks via `hooks/use-deck.ts`.
- TypeScript strict mode enabled.
- Tests co-located with source files (e.g., `flashcard.test.tsx` next to `flashcard.tsx`).
- Every data-dependent component must handle loading, error, and empty states.
- Service worker caches static assets only (no dynamic caching).
- All pages work with zero network connectivity (offline-first).

### UX Design Requirements

UX-DR1: Flashcard component — front/back flip with Chinese character (32-48px), pinyin, meaning, audio button, ARIA live region.

UX-DR2: Rating Bar component — Again/Hard/Good/Easy buttons, tone-colored styling.

UX-DR3: Progress Bar component — session progress indicator.

UX-DR4: Deck Card component — deck list item in deck library.

UX-DR5: Empty State component — warm "No cards due" / "Add cards to start" encouragement, never generic.

UX-DR6: Streak Badge component — fire icon + streak count, visible in header.

UX-DR7: Audio Button component — pronunciation replay (Web Speech API).

UX-DR8: Tone Indicator component — colored tone marks on pinyin (1st=red, 2nd=orange, 3rd=green, 4th=blue, 5th=gray).

UX-DR9: Custom design tokens — Chinese character typography scale, tone colors, ink/brush aesthetic, red accent, dark mode ink-on-paper.

UX-DR10: Navigation — bottom tab bar with 6 tabs (Review | Decks | Grammar | Conversation | Progress | Settings), Review as default landing.

UX-DR11: Dark mode toggle — Tailwind `darkMode: 'class'` with Ink Black (#0D0D0D) / Paper Cream (#F5F2EB) paired theme.

UX-DR12: Color system — Ink Black (#1A1A1A), Paper Cream (#F5F2EB), Vermillion Red (#E63946), Jade Green (#2A9D8F), Imperial Gold (#D4A574) + tone colors.

UX-DR13: Typography system — Noto Sans SC for Chinese characters, Inter for UI text and pinyin.

UX-DR14: Onboarding flow — Welcome → Choose HSK 1 deck → Quick tutorial (3 cards) → Rate first card → Set daily goal → Start daily review.

UX-DR15: Review session flow — Show due count → Card front → Tap to reveal (flip) → Auto-play audio → Rate (Again/Hard/Good/Easy) → Next card → Session complete screen with stats.

UX-DR16: Custom deck creation flow — Decks tab → + New Deck → Name deck → Add cards (character, auto-fill pinyin, definition) → Save → Start reviewing.

UX-DR17: Responsive design — Mobile-first (320px+ single column, bottom tabs), tablet (768px+ wider cards), desktop (1024px+ centered max-width).

UX-DR18: Accessibility — WCAG 2.1 AA, 4.5:1 contrast minimum, 48px minimum tap targets, keyboard navigation (Tab/Enter/1-4), visible focus rings, screen reader (VoiceOver, TalkBack).

UX-DR19: Feedback patterns — XP earned toast (top-right, 2s auto-dismiss), streak milestone celebration (>7 days), gentle inline error messages (no blocking modals), jade green success indicators.

UX-DR20: Card interaction — Tap to flip, swipe left = Again, swipe right = Good, undo button appears for 5s after rating.

UX-DR21: PWA install prompt — Make "add to home screen" feel rewarding, not technical.

UX-DR22: Grammar Lesson Viewer component — pattern name + explanation + scrollable example sentences with tap-to-breakdown.

UX-DR23: Grammar breakdown panel — word-by-word display showing character, pinyin, translation, and grammatical role for each word in a sentence.

UX-DR24: Grammar Card component — SRS review card showing grammar pattern on front, pattern explanation + sentence breakdown on back, "Grammar" badge.

UX-DR25: Dialogue Player component — multi-turn conversation display with speaker labels, audio auto-play, and tap-to-dictionary word lookup.

UX-DR26: Role-Play Session component — assigned speaker role, hidden lines, tap-to-reveal answer flow, Perfect/Good/Missed rating, score screen.

### FR Coverage Map

| FR | Epic | Description |
|----|------|-------------|
| FR-001 | Epic 1 — Core Review Loop | Display vocabulary cards |
| FR-002 | Epic 1 — Core Review Loop | Multiple card types |
| FR-010 | Epic 1 — Core Review Loop | SM-2 algorithm |
| FR-011 | Epic 1 — Core Review Loop | Card SRS data storage |
| FR-012 | Epic 1 — Core Review Loop | Quality rating scale |
| FR-013 | Epic 1 — Core Review Loop | Review queue ordering |
| FR-040 | Epic 1 — Core Review Loop | IndexedDB local storage |
| FR-003 | Epic 2 — Deck & Card Management | Custom deck & card CRUD |
| FR-004 | Epic 2 — Deck & Card Management | Pre-loaded HSK 1 deck |
| FR-020 | Epic 3 — Streaks, XP & Dashboard | Streak counter |
| FR-021 | Epic 3 — Streaks, XP & Dashboard | Streak freeze |
| FR-022 | Epic 3 — Streaks, XP & Dashboard | XP system |
| FR-023 | Epic 3 — Streaks, XP & Dashboard | Configurable daily goal |
| FR-024 | Epic 3 — Streaks, XP & Dashboard | Visual progress indicators |
| FR-030 | Epic 3 — Streaks, XP & Dashboard | Dashboard view |
| FR-031 | Epic 3 — Streaks, XP & Dashboard | Per-deck statistics |
| FR-041 | Epic 4 — Navigation, Settings & PWA | Data export |
| FR-042 | Epic 4 — Navigation, Settings & PWA | No account required |
| FR-050 | Epic 5 — Grammar & Conversation | Grammar lesson viewer |
| FR-051 | Epic 5 — Grammar & Conversation | Sentence word-by-word breakdown |
| FR-052 | Epic 5 — Grammar & Conversation | HSK-level filtered grammar |
| FR-053 | Epic 5 — Grammar & Conversation | Grammar companion SRS cards |
| FR-060 | Epic 5 — Grammar & Conversation | Scripted conversation scenarios |
| FR-061 | Epic 5 — Grammar & Conversation | Dialogue display with audio |
| FR-062 | Epic 5 — Grammar & Conversation | Role-play mode |
| FR-063 | Epic 5 — Grammar & Conversation | Conversation vocabulary extraction |
| FR-064 | Epic 5 — Grammar & Conversation | XP for conversation completions |

## Epic List

### Epic 1: Core Review Loop
Users can open the app, complete onboarding, review due cards from the HSK 1 deck, flip cards, rate their recall, and complete a review session with audio.
**FRs covered:** FR-001, FR-002, FR-010, FR-011, FR-012, FR-013, FR-040
**UX-DRs covered:** UX-DR1, UX-DR2, UX-DR3, UX-DR7, UX-DR14, UX-DR15, UX-DR20
**Architecture:** Data layer setup (Dexie.js + schema + Zod), SM-2 engine, scheduler, flashcard/rating bar/progress bar components, review session hook, onboarding flow, audio via Web Speech API

### Epic 2: Deck & Card Management
Users can browse the pre-loaded HSK 1 deck, create custom decks, and add/edit/delete cards with pinyin auto-fill.
**FRs covered:** FR-003, FR-004
**UX-DRs covered:** UX-DR4, UX-DR16
**Architecture:** Deck CRUD, card CRUD, deck card component, card form, deck library page

### Epic 3: Streaks, XP & Progress Dashboard
Users see their streak, earn XP, track daily goals, and view a dashboard with per-deck stats, mastery levels, and review forecast.
**FRs covered:** FR-020, FR-021, FR-022, FR-023, FR-024, FR-030, FR-031
**UX-DRs covered:** UX-DR5, UX-DR6, UX-DR19
**Architecture:** Streak engine, XP system, dashboard components, empty states, feedback toasts/celebrations

### Epic 4: Navigation, Settings, PWA & Polish
Users navigate via bottom tabs, toggle dark mode, export data, install as PWA — with full accessibility, responsive design, and design token system.
**FRs covered:** FR-041, FR-042
**UX-DRs covered:** UX-DR8, UX-DR9, UX-DR10, UX-DR11, UX-DR12, UX-DR13, UX-DR17, UX-DR18, UX-DR21
**NFRs covered:** All NFRs
**Architecture:** Bottom tab nav, dark mode toggle, settings page (export, goals), PWA install + service worker, responsive breakpoints, tone indicators, design tokens

### Story 1.1: Seed HSK 1 Deck & Display First Card

As a new user,
I want to open the app and see my first Chinese vocabulary card from the pre-loaded HSK 1 deck,
So that I can start learning immediately without any setup.

**Acceptance Criteria:**

**Given** the app is opened for the first time
**When** the app loads
**Then** Dexie.js is initialized with Deck, Card, and User tables
**And** the HSK 1 deck (~150-200 characters) is seeded into the database

**Given** the HSK 1 deck is seeded
**When** the review page loads
**Then** a card component displays a Chinese character
**And** the card shows the pinyin and English definition below the character

### Story 1.2: Implement SM-2 SRS Algorithm & Scheduler

As a learner,
I want the app to schedule my card reviews using spaced repetition,
So that I review cards at optimal intervals for long-term retention.

**Acceptance Criteria:**

**Given** the SM-2 algorithm is implemented
**When** a card is rated with quality 0-5
**Then** the easiness factor, repetition count, and next review interval are calculated per the SM-2 formula
**And** EF has a minimum of 1.3

**Given** cards have review data stored
**When** the review queue is queried
**Then** due cards (nextReviewDate <= today) are returned first, ordered by oldest due date
**And** new cards (never reviewed) are returned after due cards, up to a configurable limit

**Given** the ReviewData table exists
**When** a card is reviewed
**Then** the quality rating, timestamp, and updated SRS parameters are persisted

### Story 1.3: Build Interactive Review Session UI

As a learner,
I want to flip cards, rate my recall, hear pronunciation, and see my session progress,
So that I can complete an efficient daily review in one sitting.

**Acceptance Criteria:**

**Given** I am in a review session
**When** I tap a card
**Then** the card flips within < 100ms to reveal the answer (character, pinyin, definition)
**And** the Web Speech API auto-plays the pronunciation

**Given** the answer is revealed
**When** I tap a rating button (Again / Hard / Good / Easy)
**Then** the card is rated and the SM-2 parameters are updated
**And** the next due card is displayed

**Given** I am reviewing cards
**When** I swipe left on a card
**Then** it is rated as "Again"
**And** when I swipe right, it is rated as "Good"

**Given** I have just rated a card
**When** I tap Undo within 5 seconds
**Then** the rating is reverted and the card returns to the queue

**Given** a session is in progress
**When** cards are reviewed
**Then** a progress bar updates in real-time showing cards completed vs. total due

**Given** all due cards are reviewed
**When** the last card is rated
**Then** a session complete screen shows cards reviewed, XP earned, and next review time

### Story 1.4: First-Launch Onboarding Flow

As a new user,
I want a guided tutorial on first launch,
So that I understand how to use the app and can start my first review session.

**Acceptance Criteria:**

**Given** the user opens the app for the first time
**When** the app detects no existing user data
**Then** a welcome screen is displayed with the app name and a brief value statement

**Given** the welcome screen is shown
**When** the user taps Continue
**Then** the HSK 1 deck is auto-selected
**And** a 3-card tutorial begins showing how to tap to flip and rate

**Given** the 3-card tutorial is complete
**When** the user sets their daily XP goal (or accepts default of 20)
**Then** the app transitions to the daily review view with due cards ready

## Epic 2: Deck & Card Management

Users can browse the pre-loaded HSK 1 deck, create custom decks, and add/edit/delete cards with pinyin auto-fill.
**FRs covered:** FR-003, FR-004
**UX-DRs covered:** UX-DR4, UX-DR16
**Status:** COMPLETE 🎉

### Story 2.1: Deck Library & Pre-loaded HSK 1 Deck View ✅

As a learner,
I want to see all available decks and browse the HSK 1 deck contents,
So that I understand what vocabulary is available to study.

**Acceptance Criteria:**

**Given** the app has the HSK 1 deck seeded
**When** I navigate to the Decks tab
**Then** I see a list of decks showing each deck's name, card count, and mastery progress
**And** the HSK 1 deck is displayed as a built-in deck

**Given** I tap on the HSK 1 deck
**When** the deck detail view opens
**Then** I see a paginated list of all cards in the deck with character, pinyin, and definition
**And** each card shows its current mastery status (New / Learning / Review / Mastered)

### Story 2.2: Custom Deck & Card CRUD ✅

As a learner,
I want to create custom decks and add my own vocabulary cards,
So that I can study words beyond the pre-loaded HSK 1 deck.

**Acceptance Criteria:**

**Given** I am on the Decks tab
**When** I tap "+ New Deck"
**Then** I can enter a deck name and optional description
**And** the deck is created and appears in the deck list

**Given** I open a custom deck
**When** I tap "Add Card"
**Then** I see a form with fields for character, pinyin, definition, and optional example sentence
**And** pinyin is auto-filled from the character when possible
**And** the card is saved with validation (character and definition required)

**Given** I am viewing a card in a custom deck
**When** I tap Edit or Delete
**Then** I can modify the card's fields or remove it from the deck

**Given** a custom deck is empty
**When** I view it
**Then** an empty state encourages me to add the first card with a prominent "+" button

## Epic 3: Streaks, XP & Progress Dashboard

Users see their streak, earn XP, track daily goals, and view a dashboard with per-deck stats, mastery levels, and review forecast.
**FRs covered:** FR-020, FR-021, FR-022, FR-023, FR-024, FR-030, FR-031
**UX-DRs covered:** UX-DR5, UX-DR6, UX-DR19
**Status: COMPLETE 🎉**

### Story 3.1: Streak Tracking & XP System

As a learner,
I want to earn XP and maintain a daily streak,
So that I stay motivated to practice consistently.

**Acceptance Criteria:**

**Given** I complete a review session
**When** the session ends
**Then** XP is calculated based on cards reviewed and added to my total
**And** the streak counter increments by 1 day

**Given** I miss a day of practice
**When** I return the next day
**Then** the streak counter does not reset if I have a streak freeze available
**And** the streak freeze is consumed

**Given** I am a new user
**When** I complete onboarding
**Then** the daily goal is set to the configured default (20 XP)
**And** I can change it later in settings

**Given** I have a daily goal
**When** I earn enough XP to meet the goal
**Then** a visual indicator shows the goal is met for the day

### Story 3.2: Progress Dashboard & Per-Deck Statistics ✅

As a learner,
I want to see my overall progress and per-deck statistics,
So that I can track my learning velocity and identify areas needing more practice.

**Acceptance Criteria:**

**Given** I have review history
**When** I navigate to the Progress tab
**Then** the dashboard shows: current streak, total XP, cards learned by status (New/Learning/Review/Mastered)
**And** a review forecast chart shows estimated cards due for the upcoming week

**Given** I select a specific deck
**When** viewing deck statistics
**Then** I see: cards due today, breakdown by status, and average accuracy rate

**Given** cards have been rated over multiple sessions
**When** viewing the dashboard
**Then** mastery levels are displayed per deck (percentage in Mastered status)

### Story 3.3: Streak Badge, Empty States & Feedback Patterns ✅

As a learner,
I want to see my streak prominently and receive encouraging feedback,
So that I feel rewarded for my progress and never see a dead end.

**Acceptance Criteria:**

**Given** I have an active streak
**When** viewing any page
**Then** a streak badge in the header shows a fire icon and current streak count

**Given** all cards are reviewed for the day
**When** I open the review page
**Then** a warm "No cards due — enjoy your day!" empty state is displayed
**And** a "Come back tomorrow" message with next review time

**Given** a deck has no cards
**When** I open it
**Then** an encouraging empty state with "+" button to add the first card

**Given** I earn XP during a session
**When** XP is awarded
**Then** a subtle toast appears (top-right, 2s auto-dismiss) showing amount earned

**Given** I reach a 7-day streak milestone
**When** the streak updates
**Then** a full-screen celebration animation is shown

## Epic 4: Navigation, Settings, PWA & Polish

Users navigate via bottom tabs, toggle dark mode, export data, install as PWA — with full accessibility, responsive design, and design token system.
**FRs covered:** FR-041, FR-042
**UX-DRs covered:** UX-DR8, UX-DR9, UX-DR10, UX-DR11, UX-DR12, UX-DR13, UX-DR17, UX-DR18, UX-DR21
**NFRs covered:** All NFRs

### Story 4.1: Bottom Tab Navigation & Dark Mode Toggle

As a learner,
I want to navigate between Review, Decks, Progress, and Settings via a bottom tab bar and toggle between light and dark themes,
So that I can quickly access any part of the app and study comfortably in any lighting.

**Acceptance Criteria:**

**Given** the app is loaded
**When** I view any page
**Then** a bottom tab bar shows four tabs: Review (default), Decks, Progress, Settings
**And** the active tab is visually highlighted with the red accent color

**Given** I tap a tab
**When** the corresponding page loads
**Then** the page content matches the selected tab
**And** the app does not reload (client-side navigation)

**Given** a theme toggle is available in the header or settings
**When** I toggle it
**Then** the app switches between Paper Cream light mode (#F5F2EB bg) and Ink Black dark mode (#0D0D0D bg)
**And** the preference is persisted via IndexedDB

### Story 4.2: Settings Page with Data Export

As a learner,
I want to configure my daily goal, view my data, and export it,
So that I have control over my learning preferences and can back up my progress.

**Acceptance Criteria:**

**Given** I tap the Settings tab
**When** the settings page opens
**Then** I see options: daily XP goal (with +/- controls), theme toggle, and export section

**Given** I tap Export
**When** I choose JSON or CSV format
**Then** all user data (decks, cards, review history, settings) is exported as a downloadable file
**And** no data leaves the device without this explicit user action

**Given** no account system exists
**When** viewing settings
**Then** there is no login/signup option
**And** a note explains data stays on device

### Story 4.3: PWA Install Prompt & Service Worker

As a learner,
I want to install the app on my home screen and use it offline,
So that I can study anywhere without internet and access it like a native app.

**Acceptance Criteria:**

**Given** the app is loaded in a supported browser
**When** the user has completed their first review session
**Then** a PWA install prompt is shown (not on first visit — after value is demonstrated)

**Given** the user accepts the install prompt
**When** the app is installed
**Then** it opens as a standalone window with no browser chrome
**And** the PWA manifest specifies the app name, icons, and theme colors

**Given** the app is installed and offline
**When** the user opens it
**Then** static assets (HTML, CSS, JS) load from the service worker cache
**And** the review flow works fully with no network (cards load from IndexedDB)

### Story 4.4: Design Token System, Tone Indicators, Responsive Design & Accessibility Compliance

As a learner,
I want the app to look polished, use Chinese-authentic colors and typography, and work well on any device with full accessibility support,
So that my study experience is visually pleasing, legible, and usable everywhere.

**Acceptance Criteria:**

**Given** design tokens are configured
**When** styles are applied
**Then** the Tailwind config is extended with: Ink Black, Paper Cream, Vermillion Red, Jade Green, Imperial Gold
**And** tone colors are defined for pinyin (1st red, 2nd orange, 3rd green, 4th blue, 5th gray)
**And** typography uses Noto Sans SC for Chinese characters and Inter for UI/pinyin

**Given** a card shows pinyin with tone marks
**When** a tone indicator component renders
**Then** the tone number is displayed in the corresponding tone color

**Given** the app is viewed on different screen sizes
**When** on mobile (320px+)
**Then** content is single-column with bottom tab navigation
**When** on tablet (768px+)
**Then** cards are wider and dashboard shows side-by-side stats
**When** on desktop (1024px+)
**Then** content is centered with max-width and more whitespace

**Given** accessibility requirements
**When** the app renders
**Then** all text meets 4.5:1 minimum contrast ratio
**And** all interactive elements have 48px minimum tap targets
**And** card content is exposed via ARIA live regions for screen readers
**And** the review flow is fully navigable via keyboard (Tab, Enter, 1-4 for ratings)
**And** visible focus rings appear on all interactive elements

**Given** target browser requirements
**When** the app loads
**Then** it functions correctly on Chrome, Firefox, Safari, Edge (latest 2 versions)
**And** on iOS Safari and Chrome Android

## Epic 5: Grammar Lessons & Conversation Practice

Users can study Chinese grammar patterns through structured lessons with word-by-word sentence breakdowns, and practice conversations in scripted dialogue scenarios with role-play mode.

**FRs covered:** FR-050, FR-051, FR-052, FR-053, FR-060, FR-061, FR-062, FR-063, FR-064
**UX-DRs covered:** UX-DR22, UX-DR23, UX-DR24, UX-DR25, UX-DR26
**Architecture:** Grammar lesson components, conversation dialogue player, role-play session, grammar progress tracking, conversation vocabulary extraction

### Story 5.1: Grammar Lesson Viewer & Example Card Integration

As a learner,
I want to study grammar patterns with clear explanations and see them broken down in example sentences,
So that I understand how Chinese sentences are structured, not just individual words.

**Acceptance Criteria:**

**Given** I open a grammar lesson
**When** the lesson loads
**Then** I see the grammar pattern name, explanation in English, and 3-5 example sentences

**Given** I am viewing example sentences in a grammar lesson
**When** I tap an example sentence
**Then** a breakdown view shows each word/phrase with: character, pinyin, translation, and grammatical role (subject, verb, object, modifier, particle)
**And** the grammar pattern being taught is highlighted within the sentence

**Given** a grammar lesson has companion flashcards
**When** I complete the lesson
**Then** grammar-specific cards are added to my review queue
**And** those cards show the grammar pattern on the front and the breakdown on the back

**Given** I am reviewing a grammar card
**When** the card appears
**Then** the front shows a sentence with the grammar pattern highlighted and asks "What grammar pattern is this?"
**And** the back shows the pattern name + explanation

### Story 5.2: Conversation Scenario Player

As a learner,
I want to practice reading and listening to real conversations,
So that I can build listening comprehension and see vocabulary in context.

**Acceptance Criteria:**

**Given** I open a conversation scenario
**When** it loads
**Then** a multi-turn dialogue is displayed (2+ speakers, 5-15 exchanges)
**And** each line shows: speaker name, Chinese text, pinyin, and English translation
**And** audio auto-plays each line (Web Speech API)

**Given** I am in a conversation scenario
**When** I tap any line
**Then** that line's audio replays
**And** individual words in the line can be tapped to see dictionary popup (pinyin + definition)

**Given** a conversation contains new vocabulary (not in my learned cards)
**When** I complete the scenario
**Then** I am prompted to optionally add the new words to a "Conversation Vocabulary" deck for SRS review

### Story 5.3: Role-Play Dialogue Mode

As a learner,
I want to practice speaking by taking one side of a conversation,
So that I build active recall and speaking confidence.

**Acceptance Criteria:**

**Given** I enter role-play mode for a conversation scenario
**When** the scenario starts
**Then** I am assigned one speaker role
**And** the other speaker's lines are shown with audio
**And** my character's lines are hidden — I must say/type them

**Given** a line is my turn
**When** I tap to reveal the answer
**Then** the correct line is shown with pinyin and translation
**And** I rate my accuracy (Perfect / Good / Missed)

**Given** I complete a role-play session
**When** the scenario ends
**Then** I see a score showing how many lines I got Perfect/Good/Missed
**And** XP is awarded for completed role-plays

### Story 5.4: Grammar & Conversation Progress Tracking

As a learner,
I want to track which grammar points I've studied and how I'm progressing,
So that I know what to review next and can see my growth.

**Acceptance Criteria:**

**Given** I have studied grammar lessons
**When** I view the Progress tab
**Then** a "Grammar" section shows: total grammar points studied, mastery level per point, and due-for-review count

**Given** I have completed conversation scenarios
**When** I view the Progress tab
**Then** a "Conversations" section shows: total scenarios completed, vocabulary extracted, and role-play scores

**Given** grammar cards are due for review
**When** grammar cards are due
**Then** they appear in the normal review queue with a "Grammar" badge

---

# Phase 2 — Epics 6-8: Content Expansion, Active Recall & Reference

_This section (Epics 6-8) is the Phase 2 expansion. It builds on the Phase 1 foundation (Epics 1-5) and adds dictionary, mock tests, cloze/typing exercises, reading passages, grammar reference, and pinyin tutorial features. All Phase 1 FRs, UX-DRs, and architectural decisions carry forward unless explicitly overridden._

_FR numbering continues from Phase 1 (FR-065 onward)._

**Input docs:**
- `prds/prd-hanzi-loop-2026-05-23/prd.md` (Phase 2 PRD)
- `architecture-phase2.md` (Phase 2 Architecture)

---

## Epic 6: Content Expansion — CEDICT Dictionary & HSK Mock Tests

Users can search the bundled CEDICT dictionary (100k+ entries), tap any Chinese word inline for instant lookup, and take timed HSK mock tests for levels 1-6 — all offline.

**FRs covered:** FR-065, FR-066, FR-067, FR-068
**Architecture:** CEDICT in-memory index (Map + prefix trie), `DictionaryProvider` context, inline lookup popup, dedicated dictionary search page, mock test state machine, 5 new Dexie.js tables

### Story 6.1: CEDICT Bundle & In-Memory Index

As a learner,
I want the app to load the full CEDICT dictionary (100k+ entries) bundled offline,
So that I can look up any Chinese word without internet access.

**Acceptance Criteria:**

**Given** the app is first launched
**When** a dictionary feature is accessed for the first time
**Then** the CEDICT JSON file (~2-3MB) is loaded from the local bundle
**And** an in-memory Map (exact character lookup) and prefix trie (partial-match search) are built
**And** the total CEDICT bundle is < 5MB uncompressed

**Given** the CEDICT index is built
**When** any dictionary lookup is performed
**Then** each entry returns: simplified character, traditional character (if different), pinyin with tone marks, English definition, and HSK level tag (or null for non-HSK words)

**Given** the app starts cold
**When** no dictionary feature is accessed
**Then** the CEDICT file is NOT loaded at app init (lazy-load on first access)

### Story 6.2: Dedicated Dictionary Search Page

As a learner,
I want a dedicated Dictionary tab where I can search by character, pinyin, or English keyword,
So that I can quickly find word definitions and usage.

**Acceptance Criteria:**

**Given** I am on the Dictionary page
**When** I type a Chinese character, pinyin (with or without tone marks), or English keyword
**Then** search results appear in real-time within 200ms of the last keystroke

**Given** I search by pinyin
**When** I type "ni3 hao3" or "ni hao"
**Then** both searches find 你好

**Given** I search by English keyword
**When** the keyword matches multiple entries
**Then** all matching results are shown

**Given** search results are displayed
**When** I view a result
**Then** it shows: character, pinyin with tone marks, English definition, and HSK level badge (1-6 or "Unlisted")

**Given** I find a word in the dictionary
**When** it is part of the HSK vocabulary
**Then** I can tap "Add to Custom Deck" to create an SRS card from that word

### Story 6.3: Inline Tap-to-Lookup

As a learner,
I want to tap any Chinese word in review cards, grammar lessons, conversation dialogues, or reading passages to see a dictionary popup,
So that I never have to leave my current view to look up a word.

**Acceptance Criteria:**

**Given** I am viewing any Chinese text (flashcard front/back, grammar sentence, conversation dialogue, reading passage)
**When** I tap a Chinese character sequence
**Then** the longest CEDICT match is looked up (e.g., tapping 我们 shows 我们, not 我)
**And** a popup appears within 100ms showing the dictionary entry (character, pinyin, definition, HSK level)

**Given** an inline lookup popup is displayed
**When** I tap outside the popup or tap the close button
**Then** the popup dismisses

**Given** I am in a reading passage
**When** text is selected
**Then** word boundaries are respected (not individual characters where multi-character words exist)

### Story 6.4: HSK Mock Tests

As an HSK exam candidate,
I want to take timed mock tests for any HSK level (1-6),
So that I can assess my readiness for the real exam.

**Acceptance Criteria:**

**Given** I open the Mock Test page
**When** I select an HSK level (1-6)
**Then** a test session starts with questions drawn from HSK-tagged CEDICT vocabulary and grammar points
**And** the default test has ~40 questions matching the real HSK format (character recognition, pinyin matching, sentence word order, gap-fill)

**Given** a test is in progress
**When** the timer counts down
**Then** the test auto-submits when time expires

**Given** I complete or submit a test
**When** results are shown
**Then** I see: total score (percentage), pass/fail status (60% threshold), breakdown by question type, and a list of wrong answers with correct answers
**And** a "Review These" button creates an SRS review session from missed items

**Given** I partially complete a test and navigate away
**When** I return to mock tests
**Then** the test progress is persisted and I can resume

**Given** question data is stored
**When** a test loads
**Then** questions are read from bundled JSON (< 200KB per HSK level)

### Story 6.5: Mock Test Results Persistence

As an exam candidate,
I want my mock test results saved locally,
So that I can track my progress across multiple attempts.

**Acceptance Criteria:**

**Given** I complete a mock test
**When** the results screen appears
**Then** the result is persisted to the `mockTestResults` IndexedDB table with: level, score, date, and per-question answers (questionId, selected answer, correct answer)

**Given** I have taken multiple mock tests
**When** I view the Progress tab
**Then** I can see a history of past test attempts and scores per HSK level

---

## Epic 7: Active Recall Modes — Cloze, Typing & Podcasts

Users can practice active recall beyond flashcards through algorithmic cloze exercises (blanking words from existing content), pinyin-to-character typing practice, and discover curated Chinese-learning podcasts.

**FRs covered:** FR-069, FR-070, FR-071
**Architecture:** Cloze generation engine (`lib/exercises/cloze.ts`), typing engine (`lib/exercises/typing.ts`), exercise UI components, podcast data JSON

### Story 7.1: Algorithmic Cloze Exercise Generation

As a learner,
I want to practice filling in blanked words from sentences I've already seen,
So that I strengthen active recall of vocabulary in context.

**Acceptance Criteria:**

**Given** I have existing sentence content (card example sentences, grammar examples, conversation dialogues)
**When** I start a cloze exercise session
**Then** sentences are algorithmically scanned and 1-3 words are blanked per sentence
**And** blanked words are shown as "____" (character recall mode) or pinyin hint (tone/character mapping mode)

**Given** a cloze exercise is displayed
**When** I respond
**Then** I can either select the correct word from 4 multiple-choice options or type the answer
**And** the correct answer is revealed after I submit or tap "Show Answer"

**Given** I complete a cloze exercise
**When** the answer is logged
**Then** the result is saved to `clozeResults` IndexedDB table with: sentence, blanked word, correct/incorrect, and timestamp
**And** incorrect responses are flagged for spaced repetition review

**Given** cloze generation is invoked
**When** sentences are analyzed
**Then** the generation completes in < 100ms (algorithmic from in-memory content)

### Story 7.2: Typing Practice (Pinyin-to-Character)

As a learner,
I want to see a pinyin prompt + English definition and type the corresponding Chinese characters,
So that I practice active character production, not just recognition.

**Acceptance Criteria:**

**Given** I start a typing practice session
**When** a prompt appears
**Then** I see: pinyin (with tone marks) + English definition
**And** I type the matching Chinese characters into a text input

**Given** I submit a typed answer
**When** the characters match the target entry exactly
**Then** it is marked correct
**When** they do not match
**Then** I get up to 2 attempts; after 2 failures, the correct character is shown and the item is marked "Needs Review"

**Given** a typing exercise is completed
**When** results are logged
**Then** they are saved to `typingResults` IndexedDB table with: cardId, character, correct/total attempts, timestamp

**Given** I am on desktop
**When** no Chinese IME is detected
**Then** a warning message suggests enabling a Chinese input method

### Story 7.3: Podcast Links Page

As a learner,
I want a curated page of Chinese-learning podcasts organized by level and topic,
So that I can find listening practice resources outside the app.

**Acceptance Criteria:**

**Given** I open the Podcasts page
**When** the page loads
**Then** I see a list of external Chinese-learning podcasts with: name, description, language level, topic, and approximate episode length
**And** podcasts are filterable by HSK level (1-6) and topic (daily life, news, culture, business)

**Given** I find a podcast I'm interested in
**When** I tap its link
**Then** it opens in the system browser (external URL)

**Given** I listen to a podcast
**When** I return to the app
**Then** I can check "Mark as listened" (persisted to `podcastProgress` IndexedDB table)

**Given** podcast data is stored
**When** the page loads
**Then** listings are read from bundled `podcasts.json` — no external API calls

---

## Epic 8: Reference & Reading — Passages, Grammar Reference & Pinyin Tutorial

Users can read graded Chinese passages at their HSK level with inline dictionary lookup, browse a structured grammar reference indexed by level, and learn pinyin and tones through an interactive tutorial with Web Speech API audio.

**FRs covered:** FR-072, FR-073, FR-074
**Architecture:** Passage viewer component, comprehension quiz component, grammar reference data (reuses Phase 1 Grammar Lesson Viewer), pinyin tutorial with Web Speech API, content JSON bundles

### Story 8.1: Graded Reading Passages

As a learner,
I want to read short Chinese passages written to my HSK level with inline dictionary lookup,
So that I practice reading comprehension with appropriate-level material.

**Acceptance Criteria:**

**Given** I open the Reading page
**When** the page loads
**Then** I see a list of available passages grouped by HSK level (1-6)
**And** each level has at least 5 passages at launch

**Given** I select a passage
**When** the passage viewer loads
**Then** the title, body text, word count, and HSK level are displayed
**And** all words are within the target HSK level vocabulary (or lower-level words for reinforcement)
**And** words at the passage's target HSK level are subtly highlighted

**Given** I am reading a passage
**When** I tap any Chinese word
**Then** the inline lookup popup (Story 6.3) shows the dictionary entry

**Given** I finish reading a passage
**When** I scroll to the bottom
**Then** 3-5 comprehension questions (multiple choice) are displayed

**Given** I answer the comprehension questions
**When** I submit my answers
**Then** my score is shown and progress is persisted to `passageProgress` IndexedDB table
**And** I can tap "Save to Review" to generate SRS cards from the passage's vocabulary

**Given** passage data is stored
**When** passages are loaded
**Then** they are read from bundled JSON files (`data/passages/hsk*.json`) — no network request

### Story 8.2: Structured Grammar Reference

As a learner,
I want to browse a complete grammar reference organized by HSK level,
So that I can quickly look up grammar patterns and study their usage.

**Acceptance Criteria:**

**Given** I open the Grammar Reference page
**When** the page loads
**Then** grammar points are grouped by HSK level (1-6)
**And** each level has at least 10 grammar points at launch
**And** I can search by grammar pattern name or keywords

**Given** I select a grammar point
**When** the detail view loads
**Then** I see: pattern name, explanation, usage rules, and 2-4 example sentences
**And** each example sentence uses the Phase 1 word-by-word breakdown component (character, pinyin, translation, grammatical role)

**Given** I study a grammar point
**When** I tap "Add to Review"
**Then** a companion SRS card is created (same mechanism as Phase 1 FR-053)
**And** the card shows the grammar pattern on front and explanation + breakdown on back

### Story 8.3: Pinyin & Tones Tutorial

As a beginner-intermediate learner,
I want an interactive tutorial covering pinyin initials, finals, and tones,
So that I can learn correct pronunciation from the start.

**Acceptance Criteria:**

**Given** I open the Pinyin Tutorial
**When** the page loads
**Then** it is sectioned into: initials, finals, tones (1-4), tone pairs, tone sandhi rules, and spelling rules (ü, y/w changes)

**Given** I am viewing any initial or final
**When** I tap "Play Audio"
**Then** the Web Speech API speaks the sound

**Given** I am viewing the tone demonstration
**When** I see a syllable with all 4 tones (e.g., mā, má, mǎ, mà)
**Then** each tone has a "Play Audio" button
**And** a tone diagram shows pitch contours

**Given** I start the interactive quiz
**When** audio plays a syllable
**Then** I identify which tone it is (multiple choice, 4 options)
**And** my quiz accuracy is tracked over time

**Given** the tutorial is used
**When** any section is accessed
**Then** all content is bundled — no network requests

---

## FR Coverage Map (Phase 2)

| FR | Epic | Description |
|----|------|-------------|
| FR-065 | Epic 6 — Content Expansion | HSK 1-6 vocabulary bundled via CEDICT |
| FR-066 | Epic 6 — Content Expansion | Dedicated dictionary search |
| FR-067 | Epic 6 — Content Expansion | Inline tap-to-lookup |
| FR-068 | Epic 6 — Content Expansion | HSK mock tests |
| FR-069 | Epic 7 — Active Recall Modes | Cloze/deletion exercises |
| FR-070 | Epic 7 — Active Recall Modes | Typing practice |
| FR-071 | Epic 7 — Active Recall Modes | Podcast links page |
| FR-072 | Epic 8 — Reference & Reading | Graded HSK reading passages |
| FR-073 | Epic 8 — Reference & Reading | Structured grammar reference |
| FR-074 | Epic 8 — Reference & Reading | Pinyin/tones tutorial |

## Architecture Coverage Map (Phase 2)

| Component | Epic | Works With |
|-----------|------|------------|
| `lib/dictionary/cedict.ts` | Epic 6 | CEDICT JSON data, DictionaryProvider |
| `lib/dictionary/search.ts` | Epic 6 | In-memory prefix trie |
| `components/dictionary/inline-lookup.tsx` | Epic 6, 7, 8 | DictionaryProvider, all text views |
| `components/dictionary/dictionary-search.tsx` | Epic 6 | `lib/dictionary/search.ts` |
| `components/dictionary/dictionary-entry.tsx` | Epic 6 | Dictionary search results |
| `hooks/use-dictionary.ts` | Epic 6 | DictionaryProvider context |
| `hooks/use-mock-test.ts` | Epic 6 | Mock test state machine |
| `lib/exercises/cloze.ts` | Epic 7 | Existing sentence content |
| `lib/exercises/typing.ts` | Epic 7 | CEDICT vocabulary |
| `components/exercises/cloze-exercise.tsx` | Epic 7 | `hooks/use-cloze` |
| `components/exercises/typing-exercise.tsx` | Epic 7 | `hooks/use-typing` |
| `components/reading/passage-viewer.tsx` | Epic 8 | Inline lookup, passage JSON |
| `components/reading/comprehension-quiz.tsx` | Epic 8 | Passage comprehension questions |
| `hooks/use-reading.ts` | Epic 8 | Passage progress + inline lookup |

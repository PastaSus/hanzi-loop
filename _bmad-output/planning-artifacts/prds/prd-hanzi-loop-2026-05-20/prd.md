---
title: HanziLoop — Product Requirements Document
status: final
created: 2026-05-20
updated: 2026-05-22
doc_workspace: D:/WebDevPersonal/hanzi-loop/_bmad-output/planning-artifacts/prds/prd-hanzi-loop-2026-05-20
---

# HanziLoop — Product Requirements Document

## 1. Executive Summary

HanziLoop is a free, open-source Chinese micro-learning app that helps users build real Mandarin fluency through bite-sized, gamified practice — with all data stored locally on the user's device.

**Problem**: Language learning apps have a 48% dropout rate before intermediate. Users abandon apps not because they're lazy, but because apps are boring, generic, or don't translate to real ability. Existing Chinese learning apps are either cloud-first (data privacy concerns) or lack gamification that makes daily practice rewarding.

**Solution**: HanziLoop combines local-first data storage (privacy by default), Chinese-specific gamification (stroke order mechanics, tone drills), and proven spaced repetition to create a fluency engine — not another lesson app.

**Target Users**: [ASSUMPTION] Adults (18+) who want conversational Mandarin, have limited time, and have tried and quit other apps. Secondary: heritage learners, HSK students, travelers.

---

## 2. Product Vision

**One-liner**: A free, open-source Chinese micro-learning app that helps anyone build real Mandarin fluency through bite-sized, gamified practice — with all data stored locally on the user's device.

**Core Identity**:
| Pillar | Definition |
|--------|------------|
| Free | No ads, no paywall for core features |
| Open | Source code public (MIT/Apache 2.0), community-contributed |
| Local-first | Data stays on device, no account required, privacy by default |
| Gamified | Streaks, XP, Chinese-specific mechanics that make daily practice feel rewarding |
| Fluency-first | Vocabulary, grammar, and conversation practice integrated into one loop — not just flashcards |

---

## 3. Market Context

### 3.1 Industry Landscape

| Metric | Value | Source |
|--------|-------|--------|
| Global language learning app market (2024) | $6.34B | Straits Research |
| Projected market (2033) | $24.39B | Straits Research |
| CAGR | 16.15% | |
| Mandarin Chinese learners globally | 40M | Confucius Institute |
| Self-learning apps revenue share | 56% | Mordor Intelligence |
| Language app downloads (2024) | 316M | |
| Duolingo revenue (FY 2025) | $1.04B | Duolingo earnings |
| Duolingo monthly active users | 113M | Q3 2024 |

### 3.2 Retention Challenge

| Metric | Value | Source |
|--------|-------|--------|
| Dropout rate before intermediate | 48% | Industry research |
| Users who complete full course | 8% | EdSurge |
| Average session length | 17 min/day | Duolingo study |
| Duolingo DAU (Q3 2024) | 37.2M | Duolingo earnings |

**Key Insight**: The value proposition isn't "60 skill levels and 3,000 vocabulary items" — it's "you can do this in 5 minutes while commuting and feel like you're making progress."

### 3.3 Competitive Analysis

| Competitor | Strength | Weakness | HanziLoop Differentiation |
|------------|----------|----------|--------------------------|
| **Duolingo** | 500M+ users, excellent gamification, free tier | Not Chinese-specific; limited speaking; data-driven | Local-first + Chinese-specific mechanics |
| **HelloChinese** | Built for Chinese from day one; stroke order; 20M users | Beginner-only; closed ecosystem; premium features | Open source + community decks |
| **Anki** | Open source; community decks; SRS | No gamification; steep learning curve; ugly UI | Modern UI + gamification + local-first |
| **Pleco** | Best dictionary with OCR | No structured learning path | Integrate deck-based learning |

**Opportunity**: No competitor combines all four: **free + open source + local-first + Chinese-specific gamification**. HanziLoop owns this intersection.

---

## 4. User Personas

### 4.1 Primary Persona: Time-Poor Self-Learner

| Attribute | Description |
|-----------|-------------|
| **Name** | Alex |
| **Age** | 25-45, any age |
| **Background** | Works full-time, commutes 30-60 min daily, tried Duolingo/HelloChinese |
| **Goal** | Have basic Mandarin conversations for travel/work |
| **Pain** | Apps feel like homework; no time for hour-long lessons; doesn't feel progress |
| **Motivation** | Loss aversion (streaks), visible progress markers, practical conversations |
| **Behavior** | Opens app during commute, 5-10 min sessions, prefers mobile |

### 4.2 Secondary Persona: Heritage Learner

| Attribute | Description |
|-----------|-------------|
| **Name** | Mei |
| **Background** | Grew up with Chinese-speaking family, never learned to read/write |
| **Goal** | Read and write Chinese to connect with family heritage |
| **Pain** | Existing apps too childish or too generic |
| **Motivation** | Cultural connection, family communication |

### 4.3 Tertiary Persona: HSK Student

| Attribute | Description |
|-----------|-------------|
| **Name** | Wei |
| **Background** | Preparing for HSK exam for university/work requirements |
| **Goal** | Pass HSK 3-4 efficiently |
| **Pain** | Need structured vocabulary, don't have time for gamified "fun" |
| **Motivation** | Exam-focused decks, progress tracking |

---

## 5. Core Features (MVP)

### 5.1 Flashcard System

**FR-001**: Display vocabulary cards showing Chinese character, pinyin, English translation, and example sentence.

**FR-002**: Support multiple card types:
- Character → Pinyin + Definition
- Pinyin → Chinese character
- Audio pronunciation (Web Speech API or CDN-hosted)

**FR-003**: User can create custom decks and add/edit/delete cards.

> **Acceptance criteria**: Card must have at minimum: `character` + `pinyin` + `definition`. Optional: `exampleSentence`, `audioUrl`. Max cards per deck: 5,000.

**FR-004**: Pre-loaded HSK Level 1 deck (150-200 characters) included in MVP.

### 5.2 Spaced Repetition System (SRS)

**FR-010**: Implement SM-2 algorithm for optimal review scheduling.

[ASSUMPTION] SM-2 is chosen for MVP simplicity. FSRS may be evaluated for v2 based on user feedback.

**FR-011**: Each card stores:
- Easiness Factor (EF), minimum 1.3
- Repetition count (n)
- Next review date (interval)
- Quality rating history

**FR-012**: Quality rating scale (0-5):
- 0: Complete blackout
- 1-2: Incorrect, remembered upon reveal
- 3: Correct with difficulty
- 4: Correct after hesitation
- 5: Perfect recall

**FR-013**: Review queue shows due cards first, then new cards (configurable limit).

### 5.3 Daily Streaks & Gamification

**FR-020**: Track consecutive days of practice (streak counter).

**FR-021**: Streak freeze: [ASSUMPTION] Users can miss 1 day without losing streak (purchasable or earned).

**FR-022**: XP system: Earn XP for:
- Completing reviews
- Learning new cards
- Daily goals hit

**FR-023**: Daily goal: [ASSUMPTION] Configurable (default: 20 XP/day, ~5-10 min).

**FR-024**: Visual progress indicators:
- Mastery level per deck (New → Learning → Review → Mastered)
- Total characters learned
- Current streak

### 5.4 Progress Tracking

**FR-030**: Dashboard showing:
- Current streak
- Total XP
- Cards learned (by status)
- Review forecast (upcoming week)
- Time spent today

**FR-031**: Per-deck statistics:
- Cards due today
- Cards new/learning/review/mastered
- Average accuracy rate

### 5.6 Grammar Lessons

**FR-050**: Display grammar lessons showing a grammar pattern with explanation, example sentences, and usage notes.

**FR-051**: Each example sentence in a grammar lesson shows a word-by-word breakdown (character, pinyin, translation, grammatical role).

**FR-052**: Grammar patterns are tagged to HSK levels and can be filtered by level.

**FR-053**: Completed grammar lessons generate companion review cards that appear in the SRS review queue with a "Grammar" badge.

> **Acceptance criteria**: Grammar lessons are structured content (JSON) — pattern name, explanation (English), 3-5 examples, related HSK level. Community-contributed.

### 5.7 Conversation Practice

**FR-060**: Pre-written conversation scenarios with multi-turn dialogue between 2+ speakers (5-15 exchanges per scenario).

**FR-061**: Each dialogue line shows speaker name, Chinese text, pinyin, and English translation, with audio playback via Web Speech API.

**FR-062**: Role-play mode — user takes one speaker's role, prompted to recall/type their lines, then rates accuracy (Perfect / Good / Missed).

**FR-063**: New vocabulary encountered in conversations can be optionally added to a "Conversation Vocabulary" deck for SRS review.

**FR-064**: Conversation scenarios are scorable — XP awarded for completion and role-play accuracy.

> **Acceptance criteria**: Scripted, pre-authored conversations. Not AI-generated. Community-contributable format. Minimum 5 scenarios at launch aligned to HSK 1 vocabulary.

### 5.8 Data Management

**FR-040**: All data stored locally via IndexedDB:
- User progress (streak, XP, settings)
- Card review history
- Custom decks and cards

**FR-041**: Export functionality: JSON/CSV export of all user data.

**FR-042**: No account required — data stays on device.

[ASSUMPTION] Users who reinstall lose data unless they export. Cloud sync is post-MVP.

---

## 6. Technical Architecture

### 6.1 Stack (MVP)

| Layer | Technology | Rationale |
|-------|------------|-----------|
| Frontend | Next.js (existing) | Already bootstrapped; PWA support |
| Styling | Tailwind CSS (existing) | Already configured |
| Data Storage | IndexedDB (via Dexie.js) | Structured data, async, browser-native |
| SRS Engine | Custom SM-2 implementation | No API costs, full control |
| Audio | Web Speech API | Native pronunciation, no server |
| PWA | Next.js PWA plugin | Offline capability |
| Hosting | Vercel (free tier) | Zero cost, global CDN |

### 6.2 Offline-First Design

**Implementation**:
1. **Service Worker**: Cache static assets (HTML, CSS, JS) for offline access
2. **IndexedDB**: Primary data store — user progress, cards, decks
3. **Background Sync**: [ASSUMPTION] Queue writes when offline, sync when online (post-MVP)

**Key Principle**: Offline is the default. Online is enhancement. Every feature must work with zero network connectivity.

### 6.3 Data Schema

```
User:
  - id (auto-generated)
  - createdAt
  - settings (dailyGoal, theme, etc.)

Deck:
  - id
  - name
  - description
  - cardCount
  - isBuiltIn (true for HSK decks)
  - createdAt

Card:
  - id
  - deckId
  - character
  - pinyin
  - definition
  - exampleSentence
  - audioUrl (optional)

ReviewData (per card):
  - cardId
  - easinessFactor (default 2.5)
  - repetitionCount (default 0)
  - interval (days)
  - nextReviewDate
  - lastReviewDate

GrammarLesson:
  - id
  - patternName (e.g., "是...的 construction")
  - explanation (English)
  - hskLevel
  - examples (array of { sentence, breakdown: [{ word, pinyin, translation, role }] })

ConversationScenario:
  - id
  - title
  - description
  - hskLevel
  - dialogues (array of { speaker, chinese, pinyin, english })
  - characterARole
  - characterBRole

GrammarProgress (per user):
  - grammarLessonId
  - status (new / learning / mastered)
  - lastReviewed
  - accuracy
```

---

## 7. Non-Functional Requirements

### 7.1 Performance

- **NFR-001**: App loads in < 3 seconds on 3G
- **NFR-002**: Card flip animation < 100ms
- **NFR-003**: SRS calculation completes in < 50ms (per review session, up to 50 cards)

### 7.2 Accessibility

- **NFR-010**: WCAG 2.1 AA compliance for core flows
- **NFR-011**: Screen reader support for card content
- **NFR-012**: Keyboard navigation for review flow

### 7.3 Privacy

- **NFR-020**: No data leaves device without explicit user action (export)
- **NFR-021**: No tracking or analytics in MVP
- **NFR-022**: No third-party data sharing

### 7.4 Browser Support

- **NFR-030**: Chrome, Firefox, Safari, Edge (latest 2 versions)
- **NFR-031**: Mobile: iOS Safari, Chrome Android

---

## 8. Out of Scope (Post-MVP)

| Feature | Rationale |
|---------|-----------|
| AI Conversation Partner (free-form) | Scripted conversation scenarios are in-scope (see §5.7); AI-driven free-form conversation remains post-MVP due to API costs and voice complexity |
| Cloud Sync | MVP focuses on local-first simplicity |
| Community Deck Sharing | Requires backend, moderation |
| Chinese-specific gamification (stroke scenes, tone melodies) | Core SRS + streaks sufficient for MVP |
| HSK 2-6 decks | HSK 1 deck for MVP, community can add more |
| Multi-language UI | MVP in English, Chinese UI optional |

---

## 9. Success Metrics

[ASSUMPTION] Metrics will be refined after analytics implementation.

| Metric | Target (MVP Launch) |
|--------|---------------------|
| Daily Active Users | 100 (beta) |
| Day 7 Retention | 40% |
| Day 30 Retention | 20% |
| Average Session Length | 5-10 minutes |
| Cards reviewed per day (active users) | 15-25 |

---

## 10. Open Questions

| ID | Question | Decision Needed By | Decide By |
|----|----------|-------------------|-----------|
| OQ-001 | Streak freeze: Free (1/week), purchasable, or earned? | UX Design | 2026-06-20 |
| OQ-002 | HSK deck source: Use open-source HSK dataset or create manually? | Implementation | 2026-06-20 |
| OQ-003 | Audio: Web Speech API (free, variable quality) vs. CDN-hosted (cost, quality)? | Implementation | 2026-06-20 |
| OQ-004 | PWA install prompt: Trigger on first visit or after first session? | UX Design | 2026-06-20 |

---

## 11. Technology Stack

- **Next.js**: Existing project setup
- **Dexie.js**: IndexedDB wrapper (open source, well-maintained)
- **Web Speech API**: Browser-native TTS
- **HSK vocabulary dataset**: Open-source available

**True blockers**: None identified. All dependencies are implementation choices with viable alternatives.

---

## Appendix A: Glossary

| Term | Definition |
|------|------------|
| **Deck** | A collection of flashcards. Can be built-in (e.g., HSK 1) or user-created. |
| **Card** | A single vocabulary item with front (prompt) and back (answer). |
| **Streak** | Consecutive days of completed daily practice. Resets to 0 if user misses a day without freeze. |
| **Mastered** | Card status — has been reviewed >5 times with EF >2.5 and consistent quality ≥4. |
| **Learning** | Card status — in initial learning phase, not yet in SRS review cycle. |
| **Review** | Card status — actively in SRS scheduling loop. |
| **New** | Card status — added to deck but never reviewed. |
| **XP (Experience Points)** | Gamification currency earned for completing reviews, learning cards, and hitting daily goals. |
| **SRS (Spaced Repetition System)** | Algorithm that schedules card reviews at optimal intervals for long-term retention. |

---

## Appendix B: Assumptions Index

| ID | Location | Assumption | Status |
|----|----------|------------|--------|
| ASSUMPTION-001 | §3 (Target Users) | Adults (18+) who want conversational Mandarin; any age | User-confirmed |
| ASSUMPTION-002 | §5.2 (FR-010) | SM-2 chosen for MVP simplicity; FSRS for v2 | Confirmed |
| ASSUMPTION-003 | §5.3 (FR-021) | Streak freeze: 1 day/week free or earned | Open - OQ-001 |
| ASSUMPTION-004 | §5.3 (FR-023) | Daily goal configurable, default 20 XP (~5-10 min) | Confirmed |
| ASSUMPTION-005 | §5.5 (FR-042) | Users who reinstall lose data unless exported; cloud sync post-MVP | Confirmed |
| ASSUMPTION-006 | §6.2 (Offline-First) | Background sync queue writes when offline, sync when online (post-MVP) | Confirmed |
| ASSUMPTION-007 | §9 (Success Metrics) | Metrics refined after analytics implementation | Known gap |

---

## Appendix C: SM-2 Algorithm Reference

**Interval Calculation**:
- First review: 1 day
- Second review: 6 days
- Subsequent: `interval = previous_interval * EF`

**EF Update**:
```
EF' = EF + (0.1 - (5 - q) * (0.08 + (5 - q) * 0.02))
```
Where `q` = quality rating (0-5), EF minimum = 1.3

**Reference**: [SuperMemo SM-2](http://www.supermemo.com/english/ol/sm2.htm)

---

## Appendix D: Competitive Feature Matrix

| Feature | Duolingo | HelloChinese | Anki | HanziLoop |
|---------|----------|--------------|------|-----------|
| Free tier | ✅ | ✅ (limited) | ✅ (Android) | ✅ |
| Open source | ❌ | ❌ | ✅ | ✅ |
| Local-first | ❌ | Partial | ✅ | ✅ |
| Chinese-specific SRS | ❌ | ✅ | ❌ | ✅ |
| Chinese gamification | Partial | ✅ | ❌ | ✅ (MVP: streaks) |
| HSK support | Basic | ✅ | ✅ (decks) | ✅ (deck included) |
| Custom decks | ❌ | Limited | ✅ | ✅ |
| Offline mode | Limited | ✅ | ✅ | ✅ (PWA) |

---

*Document status: final — approved 2026-05-20*
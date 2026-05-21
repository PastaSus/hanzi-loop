---
stepsCompleted: [1, 2, 3, 4]
inputDocuments: []
session_topic: 'Full product vision for HanziLoop — a Chinese micro-learning web app'
session_goals: 'Almost anyone can learn Chinese (mass-market accessibility)'
selected_approach: 'ai-recommended'
techniques_used: ['first-principles-thinking', 'what-if-scenarios', 'scamper-method']
ideas_generated: 10
ideas_list:
  - '[#1] Free-by-design MVP — Use free tiers (Vercel, Supabase free tier, etc.) so zero hosting cost until revenue kicks in'
  - '[#2] Local-first architecture — SQLite/WASM for on-device data, no server dependency, privacy by default'
  - '[#3] Open source from day one — Code on GitHub, community can contribute features and content'
  - '[#4] Graduated monetization — Free forever for core features, optional subscription for "Pro" (cloud sync, advanced analytics, exclusive decks)'
  - '[#5] Donations welcome — "Coffee" button, Open Collective, no pressure'
  - '[#6] Community-generated content — Users create and share vocabulary decks, scenarios, practice conversations (like Anki shared decks)'
  - '[#7] Tiered contributor model — "Power users" who contribute quality content get perks (badges, early features, maybe free Pro)'
  - '[#8] AI-powered but free-tier friendly — Use free LLM APIs for features, design architecture so switching AI providers is trivial'
  - '[#9] No-account-needed flow — Users can start immediately, account is optional. Data stored locally. Cloud sync = Pro feature'
  - '[#10] Crowdfund at launch — Kickstarter/Open Collective when you have a working prototype'
future_considerations:
  - '[AI Conversation Partner] — AI-powered speaking practice with native-like conversation, real-time feedback, multiple dialects'
  - '[Gamification Mechanics] — Streaks, XP, leagues, badges, stroke order "build a scene", tone drills that play melodies, character etymology as puzzles'
context_file: ''
session_active: false
workflow_completed: true
---

# Brainstorming Session Results

**Product:** HanziLoop — Chinese micro-learning web app
**Date:** 2026-05-20
**Session Duration:** ~20 minutes
**Status:** Completed

---

## Session Overview

**Original Vision:** Full product vision for a Chinese micro-learning web app
**Refined Vision:** "Almost anyone can learn Chinese" — free, local-first, open source

**Session Goals:**
- Mass-market accessibility
- Micro-learning principles
- Free to build and use
- No budget as a student

---

## Market Research (Key Findings)

**Market Size:** $24B+ in 2026, projected $50-63B by 2032 (14-16% CAGR)
**Dropout Rate:** 48% quit before intermediate level
**Main Pain Points:**
- Intermediate plateau — apps great for beginners, drop off after
- Speaking practice gaps — most apps focus on reading/writing
- Chinese-specific challenges (tones, characters, sentence logic)
- One-size-fits-all approach that doesn't fit real-life situations

**Top Competitors:** Duolingo, HelloChinese, Clozemaster, Skritter, Pleco, Anki

**Micro-learning Best Practices:**
- Bite-sized (3-10 min sessions)
- Spaced repetition (SRS)
- Problem-driven, contextual content
- Gamification boosts engagement 71%
- 50%+ better knowledge retention

---

## Idea Inventory (Organized by Theme)

### Theme 1: Architecture & Tech Constraints
- **[#1] Free-by-design MVP** — Use free tiers (Vercel, Supabase, etc.)
- **[#2] Local-first architecture** — SQLite/WASM for on-device data
- **[#8] AI-powered but free-tier friendly** — Design for easy AI provider switching
- **[#9] No-account-needed flow** — Optional account, data stays local

### Theme 2: Business & Monetization
- **[#4] Graduated monetization** — Free core + Pro subscription (cloud sync, analytics)
- **[#5] Donations welcome** — Open Collective, no pressure
- **[#10] Crowdfund at launch** — Kickstarter when prototype is ready

### Theme 3: Community & Growth
- **[#3] Open source from day one** — GitHub, community contributions
- **[#6] Community-generated content** — User-created decks and scenarios
- **[#7] Tiered contributor model** — Badges/perks for quality contributors

---

## Future Considerations (Not for MVP)

### AI Conversation Partner
- AI-powered speaking practice with native-like conversation
- Real-time pronunciation/grammar feedback
- Multiple dialect support (Mandarin variants)
- Structured lessons + free chat hybrid
- *Note: Resource-heavy — consider for post-MVP*

### Gamification Mechanics
- **Streaks** — Loss aversion for daily retention
- **XP/Points** — Immediate positive feedback
- **Leagues/Leaderboards** — Social competition
- **Badges/Achievements** — Identity signals
- **Streak Freezes** — Humane guardrails
- **Chinese-specific gamification:**
  - Stroke order practice that "builds" a scene
  - Tone drills that play melodies
  - Character etymology as mystery/puzzles to solve
- *Note: Core to retention — consider for MVP scope*

---

## Key Insights

1. **"Fluency engine" not "lesson app"** — Unit of learning should be a real conversation or real-world ability, not a lesson
2. **Free is a differentiator** — Most apps need revenue from users; HanziLoop can be community-built
3. **Local-first = privacy-first** — No server dependency, no data harvesting
4. **Gamification is essential** — Directly addresses the 48% dropout problem
5. **Chinese-specific mechanics** — Stroke order, tone practice, character etymology as game elements

---

## Session Summary

- **Total Ideas Generated:** 10
- **Techniques Used:** First Principles Thinking, What If Scenarios
- **Creative Breakthroughs:**
  - Free/open source as core identity, not afterthought
  - Local-first architecture enables privacy + no server costs
  - Community contributions solve content creation problem
  - Gamification + Chinese-specific mechanics = retention engine

**Next Recommended Steps:**
1. Define MVP scope (core SRS + one gamification mechanic?)
2. Choose tech stack (Next.js + SQLite/WASM?)
3. Create initial vocabulary deck structure
4. Set up open source repo

---

## Original Frontmatter Reference

```yaml
stepsCompleted: [1, 2, 3, 4]
selected_approach: 'ai-recommended'
techniques_used: ['first-principles-thinking', 'what-if-scenarios']
session_active: false
workflow_completed: true
```

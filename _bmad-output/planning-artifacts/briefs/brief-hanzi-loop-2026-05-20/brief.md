---
title: HanziLoop — Product Brief
status: final
created: 2026-05-20
updated: 2026-05-20
doc_workspace: D:/WebDevPersonal/hanzi-loop/_bmad-output/planning-artifacts/briefs/brief-hanzi-loop-2026-05-20
---

# HanziLoop — Product Brief

## 1. Product Vision

**One-liner:** A free, open-source Chinese micro-learning app that helps almost anyone build real Chinese fluency through bite-sized, gamified practice — with all data stored locally on the user's device.

**What this means in practice:** HanziLoop is not another "lesson app" where you complete units to feel productive. It's a fluency engine where the unit of learning is a **real conversation** or **real-world ability** (order food, ask for directions, have a basic chat). The app serves the goal, not the other way around.

**Core identity pillars:**

| Pillar | What it means |
|--------|---------------|
| **Free** | No ads, no paywall for core features, no data harvesting. Built for accessibility. |
| **Open** | Source code is public. Community can contribute features, content, and fixes. |
| **Local-first** | Data lives on the user's device. No server dependency. Privacy by default. |
| **Gamified** | Streaks, XP, and Chinese-specific mechanics make daily practice feel rewarding — not obligatory. |

---

## 2. Target Users

**[ASSUMPTION]** Primary users are adult self-learners (18-35) who want conversational Mandarin but have limited time and have tried and quit other apps.

**Secondary:** Heritage learners (growing up with Chinese family but never learned properly), students preparing for HSK exams, travelers/business visitors who need practical phrases fast.

**Core user insight:** Most language learners don't fail because they're lazy — they fail because apps are boring, generic, or don't translate to real ability. The 48% dropout rate before intermediate proves the problem is product design, not learner motivation.

---

## 3. The Problem

**Market context:**
- Language learning apps market: **$6.34B in 2024 → $24.39B by 2033** (16% CAGR)
- 48% of learners quit before reaching intermediate level
- Individual learners (self-paced, mobile-first) represent **55% of market revenue**

**Specific pain points HanziLoop addresses:**

| Pain Point | How HanziLoop responds |
|-----------|------------------------|
| Apps are great for beginners, brutal after that | Focus on **real-world fluency** from day one, not just vocabulary drills |
| Speaking practice is missing from most apps | [Future] AI conversation partner for speaking practice |
| One-size-fits-all doesn't fit real life | **Local-first architecture** allows full personalization without surveillance |
| Gamification is shallow or manipulative | **Chinese-specific gamification** — stroke order that "builds" a scene, tone drills that play melodies |
| Privacy concerns with free apps | **Zero data collection** — everything stays on device |

---

## 4. Competitive Landscape

| Competitor | Strength | Weakness |
|------------|----------|----------|
| **Duolingo** | 500M+ users, excellent gamification, free tier | Not Chinese-specific; limited speaking; data-driven |
| **HelloChinese** | Built for Chinese from day one; stroke order | Beginner-only; closed ecosystem |
| **Skritter** | Real-time stroke order correction | Paid; no speaking; intimidating UI |
| **Anki** | Open source; community decks; SRS | No gamification; steep learning curve; ugly UI |
| **Pleco** | Best dictionary with OCR | No structured learning path |
| **Clozemaster** | Vocabulary in context; gamified | No character writing; no speaking |

**Opportunity:** None of these combine all four: **free + open source + local-first + Chinese-specific gamification**. HanziLoop can own this intersection.

---

## 5. Core Features (MVP)

### MVP Scope — Phase 1

| Feature | Description |
|---------|-------------|
| **Flashcard System** | Vocabulary cards with pinyin, characters, audio, and context sentences |
| **Spaced Repetition (SRS)** | Optimal review scheduling (SM-2 algorithm or similar) |
| **Daily Streaks** | Loss aversion mechanic for retention |
| **Progress Tracking** | XP earned, characters learned, mastery levels |
| **Vocabulary Decks** | Pre-loaded HSK decks + user-created decks |

### Post-MVP (Future)

| Feature | Description |
|---------|-------------|
| **AI Conversation Partner** | Native-like dialogue with real-time feedback |
| **Community Deck Sharing** | Users share/upload vocabulary decks |
| **Chinese-Specific Gamification** | Stroke order scenes, tone melodies, etymology puzzles |
| **Cloud Sync (Pro tier)** | Sync across devices (paid feature) |
| **Street Chinese** | Slang, informal speech, colloquial expressions (bad words included for authenticity) |
| **Formal Chinese** | Proper/courteous speech for professional contexts |

---

## 6. Technical Architecture

### Stack (MVP)

| Layer | Technology | Rationale |
|-------|------------|-----------|
| **Frontend** | Next.js (existing) | Already bootstrapped; good for PWA |
| **Styling** | Tailwind CSS (existing) | Already configured |
| **Data Storage** | IndexedDB (browser) | Structured data, scalable, non-blocking API |
| **SRS Engine** | Custom or open-source | Simple to implement; no API costs |
| **Audio** | Web Speech API / CDN-hosted audio | Native pronunciation without server |
| **Hosting** | Vercel (free tier) | Zero cost until revenue; global CDN |

### Local-First Principles

- **No account required** — Users can start immediately
- **Data stays on device** — IndexedDB stores progress, settings, custom decks
- **Export anytime** — JSON/CSV export so users own their data

### Open Source Strategy

- GitHub repo from day one
- MIT or Apache 2.0 license
- Community can: submit PRs, create decks, report issues, translate
- Contributor perks: badges, early features, free Pro tier

---

## 7. Monetization Model

**Philosophy:** Free forever for core features. Revenue is optional and non-exploitative.

| Tier | Price | Features |
|------|-------|----------|
| **Free** | $0 | All core features: SRS, flashcards, streaks, vocabulary decks, offline |
| **Pro** | TBD (future) | Cloud sync, unlimited decks, advanced analytics, exclusive content |
| **Donations** | Optional | "Buy me coffee" button; Open Collective |

**Revenue triggers (future):**
- Crowdfund at launch (Kickstarter/Open Collective)
- Pro subscriptions post-MVP
- Institutional licensing (schools, universities)

---

## 8. Success Metrics

**[ASSUMPTION]** These metrics will be refined after analytics is implemented.

| Metric | Target (Year 1) |
|--------|----------------|
| **Daily Active Users** | 1,000 DAU |
| **Retention (Day 30)** | 30% of new users |
| **Average Session Length** | 5-10 minutes |
| **Decks Created** | 10+ community decks |
| **GitHub Stars** | 100+ |

---

## 9. Unknowns & Risks

| Risk | Mitigation |
|------|-----------|
| **Content creation is time-consuming** | Open source community contributions; start with HSK 1-3 decks |
| **SRS algorithm accuracy** | Use proven algorithm (SM-2); validate with beta users |
| **Gamification fatigue** | Chinese-specific mechanics (stroke order, tones) to differentiate |
| **No budget for AI features** | Plan for post-MVP; use free-tier APIs during experimentation |
| **User discovery** | GitHub, Reddit (r/ChineseLanguage), language learning communities |

---

## 10. What Makes HanziLoop Different

| Typical App | HanziLoop |
|------------|-----------|
| Revenue from ads or data | Revenue from voluntary Pro subscriptions |
| Cloud-first (your data = their asset) | Data stored locally (your data = yours) |
| Closed source (black box) | Open source (transparent, community-driven) |
| Generic gamification | Chinese-specific gamification |
| One-size-fits-all content | User-generated + community deck sharing |
| Speaking = future roadmap | Speaking = built for it |
| Sanitized, textbook-only language | Includes Street Chinese (slang, informal, colloquial) |

---

## 11. Next Steps

1. **Define MVP scope** — Core SRS + flashcards + streaks (strip everything else)
2. **Set up repo** — Initialize GitHub repo; publish README with vision
3. **Build vocabulary deck structure** — HSK 1 deck as foundation
4. **Prototype IndexedDB** — IndexedDB for vocabulary, progress, custom decks
5. **User testing** — Find 5-10 beta users from language learning communities
6. **Iterate based on feedback** — Retention data > feature requests
---
title: HanziLoop Phase 2 — Content Expansion, Active Recall & Reference
status: final
created: 2026-05-23
updated: 2026-05-23
supersedes: prd-hanzi-loop-2026-05-20 (Phase 1, Epics 1-5)
---

# HanziLoop Phase 2 — Product Requirements Document

## 0. Document Purpose

This PRD builds on the Phase 1 HanziLoop PRD (`prd-hanzi-loop-2026-05-20`) which covers the core flashcard SRS app (Epics 1-5). Phase 2 adds three new epics (Epics 6-8) to transform HanziLoop from a flashcard app into a more complete Chinese learning tool. All features remain 100% client-side — no backend, no accounts, no data leaves the device.

**Phase 2 epics:**
- Epic 6: Content Expansion — HSK 1-6 vocab, built-in CEDICT dictionary, HSK mock tests
- Epic 7: Active Recall Modes — Cloze exercises, typing practice, podcast links
- Epic 8: Reference & Reading — Graded reading passages, grammar reference, pinyin/tones tutorial

New FRs continue from Phase 1 (FR-065 onward). All Phase 1 Glossary terms, architecture decisions, and non-functional requirements carry forward unless explicitly overridden.

## 1. Vision

HanziLoop Phase 2 transforms the app from a capable SRS flashcard system into a more rounded Chinese learning companion. Phase 1 gave users vocabulary retention via spaced repetition, grammar lessons, and conversation practice. Phase 2 fills the gaps: richer reference materials (dictionary, grammar reference, reading), active recall beyond flashcards (cloze, typing), and HSK exam preparation.

The vision remains unchanged: a free, open-source, local-first Chinese learning tool that works entirely offline — now covering not just *what words mean* but *how they're used in context, how to recognize them actively, and how to prepare for HSK exams*.

## 2. Target User

### 2.1 Primary Persona (unchanged from Phase 1)

**Alex** — Time-poor self-learner, 25-45, works full-time, commutes. Uses HanziLoop Phase 1 daily for vocabulary reviews. Now needs more than flashcards: wants to understand grammar, practice active recall, look up words quickly, and eventually take HSK exams.

### 2.2 Secondary Persona: HSK Exam Candidate

**Wei** — Preparing for HSK exams (targeting HSK 3-4). Needs structured exam prep: vocabulary by HSK level, timed mock tests, and progress tracking against HSK standards.

### 2.3 Non-Users (v1)

- **Absolute beginners** who haven't learned any Chinese characters — Phase 2 assumes basic familiarity (HSK 1-level at minimum).
- **Native speakers** — the app targets learners, not heritage speakers who already read fluently.

### 2.4 Key User Journeys

- **UJ-4. Alex looks up a word mid-review.** Alex is reviewing cards, sees a new word in an example sentence. Taps the word — a dictionary popup shows the definition, pinyin, usage examples, and which HSK level it belongs to. Alex dismisses the popup and continues reviewing.
- **UJ-5. Wei takes an HSK 3 mock test.** Wei opens the app, navigates to the HSK mock test section, selects HSK 3. A timed 40-question quiz starts: character recognition, pinyin matching, sentence ordering. After completion, Wei sees a score, which items were wrong, and a link to review those vocabulary items in SRS.
- **UJ-6. Alex browses a reading passage.** Alex opens the Reading tab, picks an HSK 2 graded passage about a daily routine. Reads through, tapping unfamiliar words for instant dictionary lookup. The passage highlights HSK 2 vocabulary in blue — Alex sees the words in context and understands them better.
- **UJ-7. Alex does cloze practice.** After completing a review session, the app suggests 5 cloze exercises using sentences from the day's reviewed cards. One word is blanked out — Alex types or selects the correct character. Wrong answers are logged and can be reviewed again later.

## 3. Glossary

**New terms for Phase 2** (Phase 1 Glossary carries forward):

- **CEDICT** — The bundled CC-CEDICT dictionary dataset (Chinese-English, 100k+ entries). Included as a single JSON file in the app bundle. Source of all dictionary lookups and HSK-tagged vocabulary beyond HSK 1.
- **Dictionary** — A searchable reference showing character, pinyin, definition, usage examples, and HSK level for any Chinese word. Accessed either via dedicated tab or inline tap-to-lookup.
- **Inline Lookup** — Tap any Chinese word in any view (review, reading, grammar, conversation) to see a dictionary popup.
- **Cloze Exercise** — A sentence with one or more words blanked out. The user fills in the missing character(s). Algorithmically generated from existing sentence content.
- **Typing Practice** — A prompt (pinyin + definition) where the user types the corresponding Chinese characters.
- **Mock Test** — A timed, scored quiz simulating HSK exam format (reading, listening, grammar sections appropriate to HSK level).
- **Graded Passage** — An original Chinese text written to a specific HSK vocabulary level. All characters in the passage fall within the target HSK level's vocabulary list (with occasional lower-level words as reinforcement).
- **Grammar Reference** — A browsable, structured index of Chinese grammar points organized by HSK level. Each entry includes explanation, examples, and rules.
- **Pinyin Tutorial** — An interactive guide covering tones, initials, finals, spelling rules, and tone sandhi, with Web Speech API audio playback.

## 4. Features

### 4.1 Content Expansion (Epic 6)

**Description:** Expand the app's vocabulary coverage from HSK 1 to all 6 HSK levels by bundling the CEDICT dataset. Add a built-in dictionary with inline tap-to-lookup and dedicated search. Include HSK exam mock tests for self-assessment. This epic transforms HanziLoop from "just HSK 1" to a tool that grows with the learner all the way to advanced.

**Functional Requirements:**

#### FR-065: HSK 1-6 vocabulary bundled via CEDICT

HanziLoop bundles the full CEDICT dataset (100k+ entries) as a static JSON file loaded at app initialization. All vocabulary is tagged with HSK level (1-6) where applicable. Realizes UJ-4, UJ-5.

**Consequences (testable):**
- App loads CEDICT JSON from local bundle without network request
- Each entry has: simplified character, traditional character (if different), pinyin, English definition, HSK level tag (or null for non-HSK words)
- HSK 1 entries from CEDICT match the existing Phase 1 HSK 1 deck data
- Total bundle size for CEDICT JSON < 5MB uncompressed

**Out of Scope:**
- Real-time CEDICT updates (bundle is versioned with app releases)
- Community-contributed dictionary entries

#### FR-066: Dedicated dictionary search

A Dictionary tab in the bottom navigation provides search by Chinese character, pinyin (with or without tone marks), or English keyword. Results appear in real-time as the user types. Realizes UJ-4.

**Consequences (testable):**
- Search returns results within 200ms of last keystroke (client-side CEDICT lookup)
- Typing "ni3 hao3" and "ni hao" both find 你好
- English keyword search returns multiple results where applicable
- Each result shows: character, pinyin with tone marks, English definition, HSK level badge
- Tapping a result from the review vocabulary section offers "Add to custom deck"

#### FR-067: Inline tap-to-lookup

Tap any Chinese word in review cards, grammar lessons, conversation dialogues, reading passages, or any other Chinese text view. A popup shows the dictionary entry (character, pinyin, definition, HSK level) without navigation. Realizes UJ-4, UJ-6.

**Consequences (testable):**
- Tapping any Chinese character sequence triggers dictionary lookup
- For multi-character words, longest CEDICT match wins (e.g., tapping 我们 shows 我们 not 我)
- Popup appears within 100ms of tap
- Popup is dismissable with a tap outside or close button
- Works in: flashcard (front and back), grammar sentence breakdown, conversation dialogue, reading passage
- Text selection boundaries respect word boundaries (not individual characters where multi-character words exist)

**Out of Scope:**
- OCR / handwriting recognition lookup
- Audio pronunciation from inline popup (deferred — Phase 1 already has audio on cards)

#### FR-068: HSK mock tests

Timed, scored mock exams for each HSK level (1-6). Questions drawn from HSK-tagged CEDICT vocabulary and grammar points. Test format simulates real HSK: character recognition, pinyin matching, sentence word order, and gap-fill. Realizes UJ-5.

**Consequences (testable):**
- Each HSK level has a configurable test (default: 40 questions, matching real HSK proportions)
- Timer counts down; test auto-submits when time expires
- Scoring: percentage correct, pass/fail threshold per HSK level (60% standard)
- Results screen shows: total score, breakdown by question type, list of wrong answers with correct answers
- "Review these" button creates an SRS review session from missed items
- Test progress is persisted so users can resume partially completed tests

**Feature-specific NFRs:**
- Mock test data is bundled JSON (question templates per HSK level). < 200KB per level.

### 4.2 Active Recall Modes (Epic 7)

**Description:** Beyond standard flashcard review, add active recall exercises that force the learner to produce Chinese rather than just recognize it. Cloze exercises adaptively blank words from existing sentence content. Typing practice prompts with pinyin/definition and expects typed character input. Podcast links point to external resources for listening practice (no audio hosting).

**Functional Requirements:**

#### FR-069: Cloze/deletion exercises

Algorithmically generate cloze exercises from existing sentence content (example sentences in vocabulary cards, grammar lesson examples, conversation dialogue lines). One or more words are blanked (shown as underscores or pinyin hints). The user must identify the correct missing word(s). Realizes UJ-7.

**Consequences (testable):**
- Cloze sentences drawn from: card example sentences, grammar lesson examples, conversation dialogues
- At least one word per sentence is blanked; longer sentences may blank 2-3 words
- Blanked word shown as: "____" when testing character recall, or pinyin when testing tone/character mapping
- User selects the correct word from 4 multiple-choice options OR types the answer
- Correct answer revealed after user submits or taps "Show answer"
- Results logged: which sentence, which word, correct/incorrect, timestamp
- Incorrect cloze responses logged for spaced repetition review

**Out of Scope:**
- AI-generated cloze sentences (algorithmic-only from existing content)
- Grammar-specific cloze (blanking grammar particles specifically — deferred)

#### FR-070: Typing practice

Prompt the user with pinyin + English definition; user types the corresponding Chinese characters. Tests active character production rather than passive recognition. Realizes UJ-7.

**Consequences (testable):**
- Prompts drawn from: any card in user's decks, any HSK-level vocabulary, any CEDICT entry
- Display: pinyin (with tone marks) + English definition. Character entry via text input
- Correct: typed characters match the target entry exactly (no partial credit)
- After 2 failed attempts, show the correct character and mark as "Needs review"
- Results logged for SRS review

**Feature-specific NFRs:**
- Input method detection: warn if no Chinese IME is active on desktop

#### FR-071: Podcast links page

A curated page of external Chinese-learning podcast links organized by HSK level and topic. Each listing: podcast name, description, language level, approximate length, host language. Links open externally.

**Consequences (testable):**
- Podcast listings stored as bundled JSON data (no external API calls)
- Filterable by HSK level (1-6) and topic (daily life, news, culture, business)
- Each listing links to external URL (podcast website or RSS feed)
- Tapping a link opens in system browser
- "Mark as listened" checkbox per podcast (persisted in IndexedDB) — purely optional tracking
- Community-contributable format (JSON file)

**Out of Scope:**
- In-app podcast player or audio hosting
- Podcast RSS feed ingestion
- Auto-generated listening recommendations

### 4.3 Reference & Reading (Epic 8)

**Description:** Give users reference materials that support self-directed learning: graded reading passages at every HSK level with inline lookup, a structured grammar reference organized by HSK level, and a pinyin/tones tutorial with Web Speech API audio. Together these make HanziLoop a standalone learning resource.

**Functional Requirements:**

#### FR-072: Graded HSK reading passages

Original Chinese reading passages written to a specific HSK vocabulary level. Each passage: title, body text, word count, HSK level, and optional comprehension questions. All words in the passage fall within the target HSK level's vocabulary (plus lower-level words). Realizes UJ-6.

**Consequences (testable):**
- Minimum 5 passages per HSK level at launch (HSK 1-6 = 30 passages minimum)
- Passages range: 50-300 characters depending on level (HSK 1 shortest, HSK 6 longest)
- Inline tap-to-lookup (FR-067) works on all passage text
- HSK-level vocabulary badges: words at the passage's target level are subtly highlighted
- Comprehension questions at the end of each passage (3-5 questions, multiple choice)
- "Save to review" button to generate SRS cards from passage vocabulary
- Passages stored as bundled JSON, community-contributable format

#### FR-073: Structured grammar reference

A browsable grammar reference organized by HSK level. Each grammar point: pattern name, explanation, usage rules, 2-4 example sentences with word-by-word breakdown (reusing the Phase 1 grammar lesson component), related HSK level, and "Create SRS card" button for a grammar companion card.

**Consequences (testable):**
- Grammar points grouped by HSK level 1-6
- Minimum 10 grammar points per HSK level at launch
- Searchable by grammar pattern name or keywords
- Each entry uses the Phase 1 Grammar Lesson Viewer component for consistency
- "Add to review" creates a companion SRS card (same mechanism as Phase 1 FR-053)

**Out of Scope:**
- Grammar video or audio explanations
- Community-submitted grammar points (Phase 2 is bundled only)

#### FR-074: Pinyin/tones tutorial

An interactive tutorial covering: initials and finals table, tone 1-4 demonstration with diagrams, tone pairs and tone sandhi rules, spelling rules (ü, y/w changes, etc.). Each section includes Web Speech API audio playback.

**Consequences (testable):**
- Sectioned: initials, finals, tones, tone pairs, spelling rules
- Each initial and final has a "Play audio" button using Web Speech API
- Tone demonstration: same syllable spoken with each of the 4 tones (e.g., mā, má, mǎ, mà)
- Interactive quiz mode: play audio, user identifies the tone (multiple choice)
- Quiz results tracked: tone identification accuracy over time
- No external audio files — all speech via Web Speech API

**Out of Scope:**
- Video demonstrations of mouth/tongue position
- Voice recording and feedback (user's actual pronunciation)

## 5. Non-Goals (Explicit for Phase 2)

- **Character writing (stroke order):** No handwriting practice, stroke order diagrams, or character drawing.
- **Pronunciation feedback:** No voice recording, analysis, or pronunciation grading.
- **Community features:** No deck sharing, user profiles, forums, or social features.
- **Podcast/audio hosting:** No in-app audio player, RSS ingestion, or original audio content.
- **AI content generation:** No LLM or AI-generated content — all content is bundled, authored, or algorithmically derived.
- **Cloud sync:** Remains out of scope (same as Phase 1).
- **Multi-language UI:** English-only UI (same as Phase 1).

## 6. MVP Scope

### 6.1 In Scope (Phase 2)

- HSK 1-6 vocabulary data via CEDICT bundle
- Dedicated Dictionary tab with search + inline tap-to-lookup
- HSK mock tests for levels 1-6
- Cloze/deletion exercises from existing content
- Typing practice from vocabulary
- Curated podcast links page
- Graded HSK reading passages (min 5 per level)
- Grammar reference (min 10 points per level)
- Pinyin/tones tutorial

### 6.2 Out of Scope for MVP (Post-Phase 2)

| Feature | Reason |
|---------|--------|
| Listening comprehension exercises | Requires original audio recording, significant production cost |
| Character writing practice | Different feature domain; would need canvas/drawing |
| AI conversation partner | Requires backend, API costs |
| Cloud sync | Same as Phase 1 — remains deferred |
| User-contributed passages/content | Requires moderation, curation — Phase 3+ |

## 7. Non-Functional Requirements (Phase 2 additions)

**NFR-040**: CEDICT JSON bundle must not exceed 5MB uncompressed (app load budget).

**NFR-041**: Dictionary search must return results within 200ms of last keystroke (client-side index lookup).

**NFR-042**: Cloze/typing exercise generation must complete in < 100ms (algorithmic from in-memory content).

**NFR-043**: All new content (CEDICT, passages, grammar reference, podcast data) is bundled as static JSON/JS files — no network requests for content.

All Phase 1 NFRs (NFR-001 through NFR-031) carry forward unchanged.

## 8. Technical Architecture (Phase 2 additions)

All Phase 1 architectural decisions carry forward. Phase 2 additions:

**Data layer extensions:**
- Add `CEDICT` index to Dexie.js schema: `{ character, pinyin, definition, hskLevel, traditional? }`
- Add `mockTestResults` table: `{ level, score, date, answers: [{ questionId, selected, correct }] }`
- Add `clozeResults` table: `{ sentence, blankedWord, correct, timestamp }`
- Add `typingResults` table: `{ cardId, character, correctAttempts, totalAttempts }`
- Add `passageProgress` table: `{ passageId, completed, comprehensionScore, savedWords }`
- Add `podcastProgress` table: `{ podcastId, markedListened }`

**Content loading:**
- CEDICT JSON loaded once at app init, kept in memory for dictionary lookups
- Reading passages and grammar reference: lazy-loaded by level or search
- Cloze generation: runs on-demand from in-memory sentence content

**Routing additions:**
- `app/dictionary/` — dictionary search page
- `app/mock-test/` — HSK mock test list + session
- `app/cloze/` — cloze exercise session
- `app/typing/` — typing practice session
- `app/podcasts/` — podcast links page
- `app/reading/` — graded passage list + reader
- `app/grammar/reference/` — grammar reference (expanded from Phase 1 lessons)
- `app/tutorial/pinyin/` — pinyin/tones tutorial

## 9. Open Questions

| ID | Question |
|----|----------|
| OQ-005 | HSK mock test: Should tests auto-submit on timer expiry or allow grace completion? |
| OQ-006 | Podcast links: Who curates and maintains the initial list? |
| OQ-007 | Typing practice: Accept simplified-only or traditional too? Likely simplified-only for Phase 2. |

## 10. Assumptions Index

- ASSUMPTION-008: CEDICT JSON bundle < 5MB uncompressed — typical CEDICT exports are ~2-3MB in JSON format.
- ASSUMPTION-009: Web Speech API supports Mandarin Chinese pronunciation across all target browsers — verified in Phase 1.
- ASSUMPTION-010: Users who want typing practice already have a Chinese IME installed on their device.
- ASSUMPTION-011: Cloze exercises can be algorithmically generated from existing sentence content without producing confusing or ambiguous blanks.
- ASSUMPTION-012: 5 reading passages per HSK level and 10 grammar points per level is sufficient for a Phase 2 MVP.

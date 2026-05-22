---
title: Sprint Change Proposal — Add Grammar & Conversation Practice
status: draft
created: 2026-05-22
project: hanzi-loop
---

# Sprint Change Proposal: Grammar Lessons & Conversation Practice

## 1. Issue Summary

**Trigger**: New requirement — the current HanziLoop plan covers vocabulary learning only (HSK flashcards + SRS). There is no grammar instruction or conversation practice, which is a gap for achieving real Mandarin fluency.

**Change description**: Add grammar teaching (dedicated lessons + example sentence breakdowns) and conversation practice (dialogue-based scenarios) to the product scope.

**Category**: Strategic scope expansion

## 2. Impact Analysis

### Epic Impact

| Epic | Status | Impact |
|------|--------|--------|
| Epic 1 — Core Review Loop | Done | None |
| Epic 2 — Deck & Card Management | Backlog | Minor: card model can optionally include `grammarNotes` field |
| Epic 3 — Streaks, XP & Dashboard | Backlog | Minor: dashboard can show grammar/conversation progress |
| Epic 4 — Navigation, Settings & PWA | Backlog | Minor: settings can include grammar level preference |
| **Epic 5 — Grammar & Conversation (NEW)** | **New** | **Full scope — see below** |

### Artifact Conflicts

| Artifact | Change Required |
|----------|----------------|
| PRD | Add new requirements section (grammar lessons, conversation scenarios). Update "Out of Scope" section — AI Conversation Partner may move into scope. |
| Architecture | New data models: `GrammarLesson`, `ConversationScenario`, `DialogueTurn`. New UI components: lesson viewer, dialogue player. |
| UX Design | New screens: grammar lesson viewer, conversation scenario player, dialogue interaction. |
| Epics & Stories | Add Epic 5 with 3-4 stories (see Section 4). |
| Sprint Plan | Re-plan to include Epic 5 after current epics or in parallel. |

### Technical Impact

- **Data layer**: New Dexie.js tables for grammar lessons and conversation scenarios
- **Content**: Need grammar lesson content (HSK-aligned grammar patterns) and dialogue scripts
- **UI**: Lesson viewer component, dialogue/card-based conversation interaction
- **Audio**: Web Speech API already supports sentence-level TTS, usable for dialogues

## 3. Recommended Approach

**Path**: Direct Adjustment — add Epic 5 to the existing plan.

**Rationale**: Existing Epics 1-4 deliver the vocabulary+SRS+gamification core and are fully specified. Epic 5 is purely additive with no dependency conflicts. No rollback or MVP reduction needed.

**Effort**: High (new content models, UI patterns, lesson content authoring)
**Risk**: Medium (well-contained within Epic 5)

## 4. Detailed Change Proposals

### 4.1 New Epic 5: Grammar Lessons & Conversation Practice

**Epic goal**: Users can learn Chinese grammar patterns through structured lessons and practice conversations in dialogue-based scenarios, building toward real conversational ability.

**FRs covered (new)**:
- FR-050: Grammar lesson viewer — display grammar pattern with explanation, examples, and usage notes
- FR-051: Grammar example cards — flashcards showing grammar points in context with breakdown (subject, verb, object, particle, etc.)
- FR-052: Conversation scenarios — dialogue-based practice where user reads/listens to a scripted conversation
- FR-053: Role-play mode — user takes one side of a dialogue, prompted for responses
- FR-054: Grammar progress tracking — track which grammar points have been studied and mastery level
- FR-055: Conversation vocabulary extraction — automatically flag new vocabulary from conversations for review

#### Story 5.1: Grammar Lesson Viewer & Example Card Integration

As a learner,
I want to study grammar patterns with clear explanations and see them broken down in example sentences,
So that I understand how Chinese sentences are structured, not just individual words.

**Acceptance Criteria:**

**Given** I open a grammar lesson
**When** the lesson loads
**Then** I see the grammar pattern name (e.g., 是...的 construction), explanation in English, and 3-5 example sentences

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

#### Story 5.2: Conversation Scenario Player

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

#### Story 5.3: Role-Play Dialogue Mode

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

#### Story 5.4: Grammar & Conversation Progress Tracking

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

### 4.2 PRD Updates Needed

- **§5 Core Features (MVP)**: Add new §5.6 Grammar Lessons and §5.7 Conversation Practice sections
- **§8 Out of Scope (Post-MVP)**: Move "AI Conversation Partner" to note that basic conversation scenarios are now in scope; advanced AI-driven conversations remain post-MVP
- **§2 Product Vision**: Update to reflect grammar+conversation as part of core fluency goal
- **Data Schema (§6.3)**: Add GrammarLesson and ConversationScenario tables

### 4.3 Architecture Updates Needed

- New Dexie.js tables: `grammarLessons`, `conversationScenarios`, `dialogueTurns`, `grammarProgress`
- New library: `lib/grammar/` for grammar lesson logic, `lib/conversation/` for dialogue flow
- New components: `GrammarLessonViewer`, `ConversationPlayer`, `RolePlaySession`, `GrammarCard`
- Content files: JSON structures for grammar lessons and conversation scripts

### 4.4 UX Updates Needed

- New screen: Grammar lesson view (pattern explanation + example breakdowns)
- New screen: Conversation scenario view (dialogue display)
- New screen: Role-play mode (prompt-response flow)
- New components: Grammar breakdown card, dialogue bubble, role assignment UI
- Extend Progress dashboard: Grammar progress section, conversation stats

## 5. Implementation Handoff

**Change scope**: **Major** — requires fundamental replan with PM/Architect involvement

| Role | Responsibility |
|------|---------------|
| **PM (John)** | Review and approve PRD updates for grammar & conversation scope |
| **Architect (Winston)** | Design data models (GrammarLesson, ConversationScenario) and architecture updates |
| **UX Designer (Sally)** | Design new screens: lesson viewer, dialogue player, role-play flow |
| **Dev (Amelia)** | Implement Epic 5 stories after PRD/Architecture/UX are approved |
| **Tech Writer (Paige)** | Document grammar lesson content format for community contributors |

**Suggested sequencing**:
1. Update PRD → 2. Update Architecture → 3. Update UX Design → 4. Update Epics (add Epic 5) → 5. Sprint Planning → 6. Dev Story cycle for Epic 5

Or: proceed incrementally — approve this proposal first, then update PRD next.

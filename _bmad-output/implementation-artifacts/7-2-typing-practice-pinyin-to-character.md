---
story_id: 7-2
story_key: 7-2-typing-practice-pinyin-to-character
epic: 7
title: Typing Practice (Pinyin-to-Character)
status: ready-for-dev
created: 2026-05-23
modified: 2026-05-23
---

# Story 7.2: Typing Practice (Pinyin-to-Character)

## Story Header

**Story ID:** 7.2
**Epic:** 7 — Active Recall Modes
**Key:** 7-2-typing-practice-pinyin-to-character
**Status:** ready-for-dev
**Priority:** High

---

## User Story Statement

As a learner,
I want to see a pinyin prompt + English definition and type the corresponding Chinese characters,
So that I practice active character production, not just recognition.

---

## Acceptance Criteria (BDD Format)

### Criterion 1: Typing Prompt

```gherkin
Given I start a typing practice session
When a prompt appears
Then I see: pinyin (with tone marks) + English definition
And I type the matching Chinese characters into a text input
```

### Criterion 2: Answer Checking

```gherkin
Given I submit a typed answer
When the characters match the target entry exactly
Then it is marked correct
When they do not match
Then I get up to 2 attempts; after 2 failures, the correct character is shown and the item is marked "Needs Review"
```

### Criterion 3: Result Logging

```gherkin
Given a typing exercise is completed
When results are logged
Then they are saved to typingResults IndexedDB table with: cardId, character, correct/total attempts, timestamp
```

### Criterion 4: IME Detection

```gherkin
Given I am on desktop
When no Chinese IME is detected
Then a warning message suggests enabling a Chinese input method
```

---

## Dev Notes

### Files to Create/Modify

**`lib/exercises/typing.ts`** — Typing engine
- Sources prompts from: user's decks, HSK-level vocabulary, CEDICT entries
- Function: `getTypingPrompt(source: PromptSource): TypingPrompt`

**`components/exercises/typing-exercise.tsx`** — Typing UI
- Prompt display: pinyin (large, tone-colored) + English definition
- Text input for character entry
- Attempt tracking (max 2)
- Correct/incorrect feedback

**`hooks/use-typing.ts`** — Typing session state
- Sources: cards from active decks, HSK vocabulary by level
- Tracks: current prompt, attempts remaining, score, session state

**`app/typing/page.tsx`** — Typing practice route

### New Dexie.js Table
- `typingResults`: `{ cardId, character, correctAttempts, totalAttempts, timestamp }`

### IME Detection
- On desktop: check if `navigator.keyboard` or input event character range indicates CJK input
- Show warning banner: "Tip: Enable a Chinese input method (IME) to type characters."
- Mobile always has IME available via system keyboard

### UI States
- **Session start**: Prompt source selection (My Decks / HSK Level / All CEDICT)
- **Active**: Prompt + input + attempt counter
- **Correct**: Green checkmark, auto-advance
- **Incorrect (attempt 1)**: "Try again" message
- **Incorrect (attempt 2)**: Show correct answer, move to next
- **Complete**: Accuracy percentage, XP earned, "Needs Review" count
- **IME warning**: Yellow banner on desktop without CJK IME

---

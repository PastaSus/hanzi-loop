---
stepsCompleted: [1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12, 13, 14, 15, 16, 17]
updatedAt: '2026-05-23'
inputDocuments:
  - brief.md
  - prd.md
  - prd-hanzi-loop-2026-05-20/prd.md
  - prd-hanzi-loop-2026-05-23/prd.md (Phase 2)
  - architecture-phase2.md (Phase 2)
  - sprint-change-proposal-2026-05-22.md
---

# UX Design Specification HanziLoop

**Author:** User
**Date:** 2026-05-22

---

## 2. Project Understanding

### Project Vision

A free, open-source Chinese micro-learning app that helps users build real Mandarin fluency through bite-sized, gamified practice — with all data stored locally on the user's device.

**Core Identity:**
- Free: No ads, no paywall for core features
- Open: Source code public (MIT/Apache 2.0)
- Local-first: Data stays on device, no account required
- Gamified: Streaks, XP, Chinese-specific mechanics

### Target Users

- **Primary**: Adult self-learners (18-45) who want conversational Mandarin, have limited time, have tried and quit other apps
- **Secondary**: Heritage learners, HSK students, travelers/business visitors
- **User Context**: Commute sessions (5-10 min), mobile-first, time-poor

### Key Design Challenges

1. **Simplicity vs. Depth** — Users want quick 5-minute sessions, but SRS needs to feel comprehensive
2. **Onboarding without friction** — No account required means no barrier to entry, but how do we guide them?
3. **Offline-first UX** — How to make the "no network" state feel normal, not broken?
4. **Gamification that feels authentic** — Not shallow badges, but meaningful Chinese-specific mechanics
5. **Grammar & conversation integration** — Adding lesson-based and dialogue-based learning without disrupting the core SRS loop

### Design Opportunities

1. **Stroke order visualization** — Could be a signature visual element
2. **Tone drills as audio feedback** — Make tones feel musical, not clinical
3. **PWA install moment** — Make "add to home screen" feel rewarding, not technical

---

## 3. Core User Experience

### Defining Experience

**Core Action:** The daily SRS review session
- Users open app → see due cards → rate recall → complete session
- Average 5-10 minutes per session
- Primary value: efficient, rewarding vocabulary reinforcement

**Secondary Actions:**
- **Grammar lessons** — Study patterns with sentence breakdowns, generate companion SRS cards
- **Conversation scenarios** — Read/listen to dialogues, practice with role-play mode

**Why the review loop matters:** The SRS review is the daily habit. Grammar and conversation are deeper dives that feed back into the review loop via companion cards and extracted vocabulary.

### Platform Strategy

- **PWA (Progressive Web App)** — Mobile-first, browser-based
- **Touch interaction** — Large tap targets, swipe gestures
- **Offline-first** — All data stored locally, no network dependency
- **No installation friction** — Works immediately in browser

### Effortless Interactions

- Card flip: Instant tap, no animation delay
- Rating: One-tap buttons (Again / Hard / Good / Easy)
- Audio: Auto-play on reveal, one-tap replay
- Session: Clear progress indicator, "I'm done" always accessible
- Streak: Always visible in header, celebratory on milestone

### Critical Success Moments

1. **First review** — Interaction learned in < 3 seconds
2. **Daily goal hit** — Streak advances, XP earned, feels accomplished
3. **Progress understanding** — Dashboard shows mastery progression
4. **PWA install** — "Add to home screen" feels like unlocking full app

### Experience Principles

1. **Speed first** — Every interaction ≤ 2 taps
2. **Offline default** — No loading states, no retry buttons
3. **Progress visible** — Every action shows measurable advancement
4. **Chinese-authentic** — Design reflects Chinese aesthetics, not western templates

---

## 4. Desired Emotional Response

### Primary Emotional Goals

- **Accomplished** — "I did something meaningful in just 5 minutes"
- **In control** — "My data is mine, my progress is mine"
- **Confident** — "I'm actually learning, not just playing a game"
- **Trust** — No hidden costs, no manipulation, local data

### Emotional Journey Mapping

| Moment | Desired Emotion |
|--------|-----------------|
| First open | Curiosity, no friction |
| First card | "Oh, this is simple" |
| Completing daily goal | Accomplishment, streak pride |
| Seeing progress | Confidence, motivation |
| Returning tomorrow | Habit, streak protection |

### Micro-Emotions

- **Confidence** over confusion (simple, clear UI)
- **Accomplishment** over frustration (quick wins)
- **Trust** over skepticism (no hidden tricks, local data)
- **Calm** over anxiety (no urgency tactics, optional)

### Design Implications

| Emotion | UX Approach |
|---------|-------------|
| Accomplishment | XP animations, streak celebration, mastery progress |
| Trust | No login required, export data visible, no hidden tricks |
| Calm | No urgency tactics, "done when done" philosophy |
| Progress | Visual mastery levels, cards learned counter |

### Emotional Design Principles

1. **Progress over pressure** — Gamification motivates, doesn't manipulate
2. **Respect over extraction** — No dark patterns, no data harvesting
3. **Simplicity over complexity** — Every interaction feels effortless
4. **Authenticity over imitation** — Chinese aesthetics, not western copy

---

## 5. UX Pattern Analysis & Inspiration

### Inspiring Products Analysis

**Anki** — SRS UX Gold Standard
- One-tap review: Card → Rate → Next in 2 seconds
- Minimal UI: The card IS the interface
- Statistics dashboard is comprehensive but not overwhelming
- Undo button saves mistakes

**Notion** — Clean, Flexible
- "/" command for everything (discoverable power)
- Cmd+K search omnipresent
- Dark mode is first-class
- No learning curve for basic use

**Things 3** — Premium Calm Design
- Subtle animations feel premium, not flashy
- "Today" view shows only what matters
- Typography is exquisite
- Empty states are warm, not empty

### Transferable Patterns

| Pattern | Source | HanziLoop Application |
|---------|--------|---------------------|
| One-tap review | Anki | Card → Rate → Next in 2 seconds |
| "/" command | Notion | Card creation command palette |
| Cmd+K search | Notion | Quick deck/card search |
| Premium typography | Things | Chinese character elegance |
| Warm empty states | Things | "No cards due" feels encouraging |
| Dark mode first-class | Notion | Day/night theme from start |

### Anti-Patterns to Avoid

- **Duolingo's urgency tactics** — "Your streak will break!" notifications
- **HelloChinese's closed ecosystem** — Limited community content, proprietary format
- **Anki's ugly default UI** — We're not aiming for "functional only"

### Design Inspiration Strategy

**Adopt:** Anki's review efficiency, Notion's search, Things' typography
**Adapt:** Notion's "/" commands for our card creation
**Avoid:** Duolingo's dark patterns, closed ecosystems

---

## 6. Design System Foundation

### Design System Choice

**Tailwind CSS with custom design tokens** — Themeable foundation, already configured

### Rationale for Selection

- Already using Tailwind in the project — no new dependencies
- Chinese-authentic design needs custom work anyway
- Pre-built components would feel generic for this brand
- Full control over visual identity

### Implementation Approach

- Extend Tailwind config with custom tokens
- Build reusable card components
- Create Chinese-specific components (stroke order, tone indicators)

### Customization Strategy

**Design tokens to define:**
- Chinese character typography scale
- Tone colors (1st=red, 2nd=orange, etc.)
- Ink/brush aesthetic tokens
- Red accent for Chinese aesthetic
- Dark mode: ink-on-paper feel

---

## 7. Defining Core Experience

### Defining Experience

**"Complete my daily review in 5 minutes"**

The defining experience is the SRS review session — users do this 90% of the time. It's a complete, satisfying loop that fits any commute or coffee break.

**Why this defines the product:**
- Users describe it to friends: "I do my Chinese cards every morning"
- Measurable: "15 cards done, 5 minutes, streak maintained"
- Achievable: Fits into any break

### User Mental Model

- "I'm practicing, not learning" — incremental, not revolutionary
- "I should do this daily" — habit, not event
- "I want to see progress" — visible advancement matters
- "Quick in, quick out" — no commitment required

### Success Criteria

| Criteria | Target |
|----------|--------|
| Time per session | 5-10 minutes |
| Cards per session | 15-25 cards |
| Interaction speed | < 3 seconds per card |
| Feeling after | "I did something" |
| Streak intact | Yes |

### Novel UX Patterns

**Established pattern:** SRS/flashcards are well-known (Anki, SuperMemo)
**Our twist:** Speed-optimized, Chinese-authentic visuals, real-time progress

### Experience Mechanics

**1. Initiation:**
- Open app → immediate due cards shown
- No loading, no deck selection needed

**2. Interaction:**
- Tap card → reveals answer + audio auto-plays
- Tap rating (Again/Hard/Good/Easy) → next card
- Progress bar updates in real-time

**3. Feedback:**
- Card flip animation (< 100ms)
- Subtle XP earned popup
- Streak counter visible in header

**4. Completion:**
- "All done!" encouraging screen
- Shows: cards reviewed, XP earned, next review time
- "Come back tomorrow" — no pressure

**5. Grammar Lesson:**
- Open grammar tab → browse patterns by HSK level
- Select lesson → see pattern explanation + example sentences
- Tap any example → word-by-word breakdown (character, pinyin, translation, grammatical role)
- Complete lesson → grammar companion cards added to review queue
- Lesson marked as "studied" in progress

**6. Conversation Scenario:**
- Open conversation tab → browse scenarios by HSK level
- Select scenario → read/listen to multi-turn dialogue
- Tap any word → dictionary popup (pinyin + definition)
- Complete → prompted to add new vocab to review queue

**7. Role-Play Mode:**
- From a scenario, enter role-play
- Assigned one speaker role
- Other speaker's lines appear with audio
- Your lines hidden — tap to reveal answer
- Rate accuracy (Perfect / Good / Missed)
- Session ends with score + XP awarded

---

## 8. Visual Design Foundation

### Color System

**Primary Palette (Modern Chinese-Inspired):**

| Color | Hex | Meaning | Use |
|-------|-----|---------|-----|
| **Ink Black** | `#1A1A1A` | Traditional ink, premium | Primary text, headers |
| **Paper Cream** | `#F5F2EB` | Rice paper, warm | Background (light mode) |
| **Vermillion Red** | `#E63946` | Auspicious, not aggressive | CTAs, accents, streaks |
| **Jade Green** | `#2A9D8F` | Harmony, growth | Success states, progress |
| **Imperial Gold** | `#D4A574` | Prestige, warm accent | Highlights, badges |

**Tone Colors (for Mandarin tones):**
| Tone | Color | Hex |
|------|-------|-----|
| 1st | Red | `#E76F51` |
| 2nd | Orange | `#F4A261` |
| 3rd | Green | `#2A9D8F` |
| 4th | Blue | `#457B9D` |
| 5th | Gray | `#8D99AE` |

**Dark Mode:** Ink black background (`#0D0D0D`) with paper cream text — like reading calligraphy on dark paper.

### Typography System

| Element | Font | Size | Weight |
|---------|------|------|--------|
| Chinese characters | Noto Sans SC / System | 32-48px | 500-700 |
| Pinyin | Inter / System | 18-20px | 400 |
| English/UI | Inter | 14-16px | 400-600 |
| Headings | Inter | 20-28px | 700 |

**Rationale:** Clean sans-serif for UI, Chinese characters need larger size for readability.

### Spacing & Layout

- **Base unit:** 8px (Tailwind default)
- **Layout:** Card-centric, ample whitespace around flashcards
- **Density:** "Airy and spacious" — letting Chinese characters breathe
- **Grid:** Single column mobile-first, card-based components

### Accessibility

- WCAG 2.1 AA compliant
- Minimum contrast 4.5:1 for text
- Large tap targets (48px minimum)
- Screen reader support for card content

---

## 9. Design Direction Decision

### Directions Explored

5 visual approaches were generated as an HTML showcase at `_bmad-output/planning-artifacts/ux-design-directions.html`:

1. **Ink &bull; Minimal** — Dark black, premium, focused
2. **Paper &bull; Warmth** — Cream, warm, notebook feel
3. **Accent &bull; Red** — Bold red gradient, energetic
4. **Jade &bull; Calm** — Green tints, natural
5. **Midnight &bull; Premium** — Cool indigo, elegant

### Chosen Direction

**Paper &bull; Warmth (light mode) + Ink &bull; Minimal (dark mode)** as a paired theme.

### Rationale

- Paper matches emotional goals: warm, approachable, calm, not manipulative
- Ink as dark mode: premium, calligraphy-on-paper aesthetic
- Distinct from Duolingo (bright/gamified) and Anki (sterile/gray)
- Most "Chinese-authentic" — calligraphy metaphor resonates
- Easy to implement: flip background/text colors

### Implementation Approach

- Light mode: Paper Cream `#F5F2EB` background, Ink Black `#1A1A1A` text
- Dark mode: Ink Black `#0D0D0D` background, Paper Cream `#F5F2EB` text
- Accents: Red for streaks/CTAs, Jade for success, Gold for badges
- Tailwind `darkMode: 'class'` for manual toggle or `prefers-color-scheme`

---

## 10. User Journey Flows

### Daily Review Session

The core loop — 90% of user time.

```mermaid
flowchart TD
    A[Open App] --> B{Due cards?}
    B -->|Yes| C[Show due count]
    B -->|No| D[Show "All caught up!"]
    D --> E[Come back later]
    C --> F[Show first card front]
    F --> G[Tap to reveal]
    G --> H[Show answer + audio]
    H --> I[Rate recall]
    I --> J[Again | Hard | Good | Easy]
    J --> K{More due?}
    K -->|Yes| F
    K -->|No| L[Session complete]
    L --> M[XP earned + streak update]
    M --> N[View progress or close]
```

### First Launch (Onboarding)

No account required — get to first review ASAP.

```mermaid
flowchart TD
    A[First open] --> B[Welcome screen]
    B --> C[Choose HSK 1 deck]
    C --> D[Quick tutorial: 3 cards]
    D --> E[Rate first card]
    E --> F[Set daily goal]
    F --> G[Start daily review]
```

### Creating a Custom Deck

For users adding their own vocabulary.

```mermaid
flowchart TD
    A[Decks tab] --> B[+ New Deck]
    B --> C[Name deck]
    C --> D[Add card: character]
    D --> E[Auto-fill pinyin]
    E --> F[Enter definition]
    F --> G{More cards?}
    G -->|Yes| D
    G -->|No| H[Save deck]
    H --> I[Start reviewing]
```

### Studying a Grammar Lesson

For learners studying sentence structure.

```mermaid
flowchart TD
    A[Grammar tab] --> B[Browse patterns by HSK level]
    B --> C[Select lesson: 是...的]
    C --> D[See pattern explanation]
    D --> E[Scroll example sentences]
    E --> F{Tap an example?}
    F -->|Yes| G[Word-by-word breakdown]
    G --> H[See: 是=verb 'to be', 的=possession particle...]
    H --> E
    F -->|No| I[Mark lesson complete]
    I --> J[Grammar cards added to review queue]
    J --> K[Continue or return to Grammar list]
```

### Practicing a Conversation Scenario

For building contextual listening and speaking.

```mermaid
flowchart TD
    A[Conversation tab] --> B[Browse scenarios]
    B --> C[Select: Ordering food]
    C --> D[Read/listen to dialogue]
    D --> E{Tap a word?}
    E -->|Yes| F[Dictionary popup: pinyin + definition]
    F --> D
    E -->|No| G[Complete scenario]
    G --> H{Add new vocab to queue?}
    H -->|Yes| I[Words added to Conversation deck]
    H -->|No| J[Return to scenario list]
    J --> K[Optional: Enter Role-play mode]
    K --> L[Assigned role: Customer]
    L --> M[Waiter lines shown + audio]
    M --> N[Say/type your line → tap to reveal]
    N --> O[Rate accuracy: Perfect / Good / Missed]
    O --> P{More lines?}
    P -->|Yes| M
    P -->|No| Q[Score screen + XP awarded]
```

### Journey Patterns

- **Review flow**: Open → Do → Rate → Repeat → Done. Every journey is a simple loop.
- **Onboarding**: Progressive disclosure — no walls of text, learn by doing.
- **Grammar**: Explain → Show examples → Break down → Generate review cards.
- **Conversation**: Listen → Read → Tap words → Complete → Optional role-play.
- **Error handling**: Undo button, always accessible.

### Flow Optimization Principles

1. **First value in 3 taps** — Every journey delivers success quickly
2. **No dead ends** — Every screen has a clear next action
3. **Visible progress** — Users always know where they are
4. **Recover gracefully** — Undo, back, and retry always available

---

## 11. Component Strategy

### Design System Components

**Foundation (Tailwind + utility classes):** Buttons, typography, spacing, colors — handled by Tailwind + custom config.

### Custom Components

| Component | Purpose | Phase |
|-----------|---------|-------|
| **Flashcard** | Displays character, pinyin, meaning, audio | 1 |
| **Rating Bar** | Again/Hard/Good/Easy buttons | 1 |
| **Progress Bar** | Session progress indicator | 1 |
| **Deck Card** | Deck list item in library | 1 |
| **Empty State** | "No cards due" encouragement | 2 |
| **Streak Badge** | Fire + streak count in header | 2 |
| **Audio Button** | Pronunciation replay | 2 |
| **Tone Indicator** | Colored tone mark on pinyin | 3 |
| **Grammar Lesson Viewer** | Pattern explanation + word-by-word sentence breakdown | Epic 5 |
| **Grammar Card** | SRS card with grammar pattern on front, breakdown on back | Epic 5 |
| **Dialogue Player** | Multi-turn dialogue display with audio + word tap | Epic 5 |
| **Role-Play Session** | Prompt → reveal → rate (Perfect/Good/Missed) flow | Epic 5 |

### Component Spec — Flashcard

| Property | Detail |
|----------|--------|
| States | Front, Back (flipped) |
| Animation | Flip < 100ms |
| Content | Character (32-48px), pinyin, meaning, audio |
| Accessibility | ARIA live region for card content |

### Implementation Roadmap

- **Phase 1** (Epic 1–2): Flashcard, Rating Bar, Progress Bar, Deck Card
- **Phase 2** (Epic 3): Empty States, Streak Badge, Audio Button
- **Phase 3** (Epic 4): Tone Indicator, animations, polish
- **Phase 4** (Epic 5): Grammar Lesson Viewer, Grammar Card, Dialogue Player, Role-Play Session

---

## 12. UX Consistency Patterns

### Button Hierarchy

| Level | Style | Example |
|-------|-------|---------|
| Primary | Red filled | Start review, Confirm |
| Secondary | Gold outlined | Edit deck, Settings |
| Rating | Tone-colored | Again/Hard/Good/Easy |

### Feedback Patterns

- **XP earned**: Subtle toast, top-right, 2s auto-dismiss
- **Streak milestone**: Full screen celebrate when > 7 days
- **Error**: Gentle inline message, never a blocking modal
- **Success**: Jade green, subtle checkmark

### Navigation

- Bottom tab bar: **Review | Decks | Grammar | Conversation | Progress | Settings**
- Review is default landing tab
- Grammar tab: browse lessons by HSK level
- Conversation tab: browse scenarios by HSK level
- No back button on Review — always actionable

### Empty States

- "No cards due — enjoy your day!" warm message
- "Add cards to start" with + button
- Never a generic "nothing here"

### Card Interaction

- Tap to flip, swipe left = Again, swipe right = Good
- Undo button appears for 5s after rating

---

## 13. Responsive Design & Accessibility

### Responsive Strategy

- **Mobile-first** (320px+) — 90% of usage, single column, bottom tabs
- **Tablet** (768px+) — wider cards, side-by-side stats
- **Desktop** (1024px+) — centered max-width, more whitespace

### Breakpoint Strategy

Tailwind defaults: 640px / 768px / 1024px

### Accessibility (WCAG 2.1 AA)

- Contrast: 4.5:1 minimum for readable Chinese characters
- Tap targets: 48px minimum for rating buttons
- Screen reader: ARIA live region for card content
- Keyboard: Tab through cards, Enter to flip, 1-4 for rating
- Focus indicators: Visible ring on all interactive elements

### Testing Strategy

- Real device testing: iOS Safari + Chrome Android
- Screen readers: VoiceOver (iOS), TalkBack (Android)
- Keyboard-only navigation test
- Color blindness simulation for tone indicators

### Implementation Guidelines

- Use relative units (rem, %)
- Mobile-first media queries
- Semantic HTML structure
- ARIA labels and keyboard handlers
- High contrast mode support

---

---

# Phase 2 UX Design — Epics 6-8 Expansion

_This section extends the Phase 1 UX design for Phase 2 features (Content Expansion, Active Recall Modes, Reference & Reading). All Phase 1 design tokens, typography, color system, accessibility standards, and component conventions carry forward. New features are additive — no existing flows are replaced._

---

## 15. Phase 2 Defining Experiences

### Dictionary Lookup & Search

**Core Action:** Look up any Chinese word in under 2 seconds — either by tapping it inline or searching the dedicated dictionary page.

**Secondary Actions:**
- Browse dictionary search results, filter by HSK level
- Add dictionary words to custom decks for SRS review

**Why this matters:** The dictionary is the most-used reference tool for any language learner. Making lookup instant and always accessible (inline tap) removes friction from every other learning activity.

### Active Recall Practice (Cloze & Typing)

**Core Action:** Produce Chinese characters from pinyin/definition prompts, and fill in blanked words from familiar sentences — beyond just recognizing flashcards.

**Secondary Actions:**
- Review incorrect cloze/typing results as SRS cards
- Track accuracy improvement over time

**Why this matters:** Flashcards test recognition. Cloze and typing test **production** — a harder, more effective skill that builds real fluency.

### Reading & Reference

**Core Action:** Read a graded passage at your level with instant dictionary lookup, then test comprehension.

**Secondary Actions:**
- Browse grammar reference by HSK level
- Study pinyin/tones interactively with audio

**Why this matters:** Reading connected text at the right level bridges vocabulary learning and real-world language use. Grammar reference and pinyin tutorial turn the app into a self-contained learning resource.

---

## 16. Phase 2 User Journeys

### Dictionary Search Flow

```mermaid
flowchart TD
    A[Open Dictionary tab] --> B[Search bar focused]
    B --> C[Type: character / pinyin / English]
    C --> D{Results found?}
    D -->|Yes| E[Show results list with HSK badges]
    D -->|No| F[Show "No results" with suggestion]
    E --> G{Tap a result?}
    G -->|Yes| H[Show full entry]
    H --> I[Character, pinyin, definition, examples]
    I --> J[Option: Add to Custom Deck]
    J --> K[Continue searching or close]
    G -->|No| B
```

### Inline Lookup Flow

```mermaid
flowchart TD
    A[Reading any Chinese text] --> B[Tap a word]
    B --> C[Longest CEDICT match resolved]
    C --> D[Popup appears: character, pinyin, def, HSK level]
    D --> E{Tap outside or close?}
    E -->|Yes| F[Popup dismisses]
    E -->|No| G[Continue reading / interacting]
```

### HSK Mock Test Flow

```mermaid
flowchart TD
    A[Mock Test tab] --> B[Select HSK level 1-6]
    B --> C[See test info: # questions, time limit]
    C --> D[Start test]
    D --> E[Question 1 of 40]
    E --> F[Answer: multiple choice / ordering]
    F --> G[Next question or flag for review]
    G --> H{Time remaining?}
    H -->|Timer expires| I[Auto-submit]
    H -->|All answers done| I
    I --> J[Results screen: score, pass/fail, breakdown]
    J --> K[Review wrong answers]
    K --> L[Option: "Review These" creates SRS session]
```

### Cloze Exercise Flow

```mermaid
flowchart TD
    A[Cloze tab or post-review suggestion] --> B[Session starts]
    B --> C[Show sentence with blank]
    C --> D{User responds}
    D -->|Select from 4 choices| E[Answer checked]
    D -->|Type answer| E
    E --> F{Correct?}
    F -->|Yes| G[Green feedback, next sentence]
    F -->|No| H[Show correct answer, log for review]
    G --> I{More sentences?}
    H --> I
    I -->|Yes| C
    I -->|No| J[Session complete: score + XP]
```

### Typing Practice Flow

```mermaid
flowchart TD
    A[Typing tab] --> B[Show prompt: pinyin + definition]
    B --> C[User types Chinese characters]
    C --> D{Character input detected?}
    D -->|No IME| E[Warning: enable Chinese IME]
    E --> C
    D -->|Yes| F{Match exact?}
    F -->|Yes| G[Correct, next prompt]
    F -->|No| H[Incorrect. 2 attempts total]
    H --> I{Attempts remaining?}
    I -->|Yes| C
    I -->|No| J[Show correct answer, mark "Needs Review"]
    G --> K{More prompts?}
    J --> K
    K -->|Yes| B
    K -->|No| L[Session complete: accuracy + XP]
```

### Reading Passage Flow

```mermaid
flowchart TD
    A[Reading tab] --> B[Browse passages by HSK level]
    B --> C[Select passage]
    C --> D[Passage viewer: title + body text]
    D --> E{Tap a word?}
    E -->|Yes| F[Inline lookup popup]
    F --> D
    E -->|No| G[Scroll to comprehension questions]
    G --> H[Answer 3-5 MCQs]
    H --> I[Score shown + progress persisted]
    I --> J[Option: Save vocabulary to SRS]
    J --> K[Return to passage list or other tab]
```

### Grammar Reference Flow

```mermaid
flowchart TD
    A[Grammar Reference tab] --> B[Browse by HSK level 1-6 or search]
    B --> C[Select grammar point]
    C --> D[Pattern explanation + examples]
    D --> E{Tap example sentence?}
    E -->|Yes| F[Word-by-word breakdown]
    F --> D
    E -->|No| G[Tap "Add to Review"]
    G --> H[Companion SRS card created]
    H --> I[Continue browsing or close]
```

### Pinyin Tutorial Flow

```mermaid
flowchart TD
    A[Tutorial tab > Pinyin] --> B[Section: initials, finals, tones, tone pairs, spelling rules]
    B --> C[Select section]
    C --> D[Interactive content with Play Audio buttons]
    D --> E{In quiz mode?}
    E -->|Yes| F[Play audio → identify tone]
    F --> G[Track accuracy]
    G --> H{More quiz?}
    H -->|Yes| F
    H -->|No| I[Show accuracy summary]
    I --> B
    E -->|No| B
```

---

## 17. Phase 2 Components

### New Components

| Component | Purpose | Epic |
|-----------|---------|------|
| **Dictionary Search Bar** | Real-time search input with debounced CEDICT lookup | 6 |
| **Dictionary Search Results** | Results list with HSK level badges, add-to-deck action | 6 |
| **Inline Lookup Popup** | Floating popup over any text: character, pinyin, definition, HSK level | 6 |
| **Mock Test Session** | Timed question-by-question test UI with progress and timer | 6 |
| **Mock Test Results** | Score, pass/fail, question breakdown, "Review These" action | 6 |
| **Cloze Exercise** | Sentence with blanked word(s), 4-choice or type-in answer | 7 |
| **Typing Exercise** | Pinyin/definition prompt with character input field, 2-attempt limit | 7 |
| **Podcast List** | Filterable podcast links with "Mark listened" toggle | 7 |
| **Passage Viewer** | Graded reading passage with inline lookup, level highlights | 8 |
| **Comprehension Quiz** | 3-5 MCQs after passage, score + save vocabulary action | 8 |
| **Grammar Reference Viewer** | Browsable grammar points by HSK level with word-by-word breakdown | 8 |
| **Pinyin Tutorial Sections** | Interactive tabs: initials, finals, tones, tone pairs, spelling rules | 8 |
| **Tone Identification Quiz** | Play audio → identify tone (4-choice), accuracy tracking | 8 |

### Component Spec — Inline Lookup Popup

| Property | Detail |
|----------|--------|
| States | Hidden, Visible (shown on tap) |
| Trigger | Tap any Chinese character sequence in text |
| Animation | Fade in < 100ms |
| Content | Character (large), pinyin with tone-colored marks, English definition, HSK level badge (1-6 or gray for unlisted) |
| Dismiss | Tap outside or close button |
| Position | Above or below tapped text (viewport-aware) |
| Accessibility | ARIA live region on popup content |

### Component Spec — Mock Test Session

| Property | Detail |
|----------|--------|
| States | Setup (level select), Active (question-by-question), Paused, Complete |
| Timer | Countdown, auto-submit on expiry |
| Question Types | Multiple choice (character/pinyin matching), sentence ordering, gap-fill |
| Progress | Question X of 40 + progress bar |
| Navigation | Next / Previous / Flag for review |
| Result | Score percentage, pass/fail (60% threshold), per-question breakdown |

### Component Spec — Passage Viewer

| Property | Detail |
|----------|--------|
| States | Loading, Active, Quiz mode, Complete |
| Content | Title, body text, word count, HSK level badge |
| Highlighting | Target-level vocabulary subtly highlighted |
| Inline Lookup | Tap any word → Inline Lookup Popup |
| Comprehension | 3-5 MCQs at end, scored on submit |
| Action | "Save to Review" adds passage vocabulary to SRS |

---

## 18. Phase 2 Navigation & Tab Updates

### Updated Bottom Tab Bar

The Phase 1 bottom tab bar (Review | Decks | Grammar | Conversation | Progress | Settings) is extended for Phase 2:

**Phase 2 navigation structure:**
- **Review** (default) — always the primary landing
- **Decks** — deck library, unchanged
- **Dictionary** — NEW: dedicated search + inline lookup history
- **Practice** — NEW: replaces individual Grammar/Conversation tabs; sub-navigation to:
  - Cloze exercises
  - Typing practice
  - Mock tests
  - Reading passages
- **Reference** — NEW: sub-navigation to:
  - Grammar reference
  - Pinyin tutorial
  - Podcast links
- **Progress** — updated: adds mock test history, cloze/typing stats, reading progress
- **Settings** — unchanged

### Dictionary Access Patterns

1. **Dedicated Dictionary tab** — full search experience with browse and browse-by-HSK-level
2. **Inline lookup** — tap-to-define from any text view (flashcard, grammar, conversation, reading)
3. **Long-pill search widget** (optional) — a compact search bar accessible from the header on any page

---

## 19. Phase 2 UX Consistency Patterns

### Feedback Patterns (Phase 2 additions)

| Event | Feedback |
|-------|----------|
| Inline lookup triggered | Subtle highlight on tapped word, popup fades in |
| Dictionary search typing | Debounced results, clear "no results" state |
| Mock test timer < 1 min | Gentle visual warning (amber countdown) |
| Cloze correct | Green highlight on filled blank, +XP toast |
| Cloze incorrect | Red highlight, correct answer shown, "Will review later" note |
| Typing correct | Green checkmark, smooth transition to next |
| Typing 2nd failure | Show correct answer, add to "Needs Review" |
| Reading passage complete | "Passage completed" + comprehension score |
| Grammar card added to SRS | Subtle "Grammar card created" toast |

### Empty States (Phase 2 additions)

| Feature | Empty State |
|---------|-------------|
| Dictionary search | "No results for [query]. Try a different spelling or keyword." |
| Mock tests | No tests attempted yet. "Take your first mock test!" |
| Reading passages | No passages loaded. "Passages will be available after content loads." |
| Podcasts | "No podcasts match this filter." |
| Pinyin tutorial | N/A — all content bundled |

### Phase 2 Error States

| Error | Handling |
|-------|----------|
| CEDICT load failure | "Dictionary data failed to load. Please restart the app." + retry button |
| Web Speech API unavailable | "Audio not supported on this browser." with fallback text-only mode |
| Dexie.js migration failure | "Database update needed. Please refresh the app." with refresh button |

---

## 20. Phase 2 Responsive & Accessibility Additions

### New Responsive Patterns

| Screen Size | Dictionary | Mock Test | Passage Viewer |
|-------------|------------|-----------|----------------|
| Mobile (320px+) | Search bar full width, results single column | Question full width, timer compact | Passage text readable, inline lookup tap |
| Tablet (768px+) | Sidebar with HSK level filter, results wider | Question + timer side by side | Split: passage left, dictionary right |
| Desktop (1024px+) | Max-width centered, advanced filters | Desktop-optimized question layout | Centered max-width, wider text |

### Accessibility Additions

| Feature | Requirement |
|---------|-------------|
| Inline lookup popup | ARIA live region announces entry content |
| Mock test timer | Screen reader announces time remaining every 5 min, then every 1 min |
| Cloze/typing feedback | ARIA announcement of correct/incorrect status |
| Reading passage | Semantic HTML (article, section, h1-h3), skip-to-content link |
| Pinyin tutorial audio | All audio buttons have ARIA labels describing the sound |
| Tone identification quiz | ARIA live region for quiz results |
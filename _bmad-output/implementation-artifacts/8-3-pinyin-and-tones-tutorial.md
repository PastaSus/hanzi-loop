---
story_id: 8-3
story_key: 8-3-pinyin-and-tones-tutorial
epic: 8
title: Pinyin & Tones Tutorial
status: ready-for-dev
created: 2026-05-23
modified: 2026-05-23
---

# Story 8.3: Pinyin & Tones Tutorial

## Story Header

**Story ID:** 8.3
**Epic:** 8 — Reference & Reading
**Key:** 8-3-pinyin-and-tones-tutorial
**Status:** ready-for-dev
**Priority:** Medium

---

## User Story Statement

As a beginner-intermediate learner,
I want an interactive tutorial covering pinyin initials, finals, and tones,
So that I can learn correct pronunciation from the start.

---

## Acceptance Criteria (BDD Format)

### Criterion 1: Tutorial Sections

```gherkin
Given I open the Pinyin Tutorial
When the page loads
Then it is sectioned into: initials, finals, tones (1-4), tone pairs, tone sandhi rules, and spelling rules (ü, y/w changes)
```

### Criterion 2: Audio Playback

```gherkin
Given I am viewing any initial or final
When I tap "Play Audio"
Then the Web Speech API speaks the sound
```

### Criterion 3: Tone Demonstration

```gherkin
Given I am viewing the tone demonstration
When I see a syllable with all 4 tones (e.g., mā, má, mǎ, mà)
Then each tone has a "Play Audio" button
And a tone diagram shows pitch contours
```

### Criterion 4: Tone Quiz

```gherkin
Given I start the interactive quiz
When audio plays a syllable
Then I identify which tone it is (multiple choice, 4 options)
And my quiz accuracy is tracked over time
```

### Criterion 5: Offline

```gherkin
Given the tutorial is used
When any section is accessed
Then all content is bundled — no network requests
```

---

## Dev Notes

### Files to Create/Modify

**`app/tutorial/pinyin/page.tsx`** — Pinyin tutorial route
- Tabbed sections: initials, finals, tones, tone pairs, spelling rules, quiz
- Quiz mode: play audio → 4-choice tone identification

### Sections
1. **Initials**: Table of all pinyin initials, each with Play Audio button
2. **Finals**: Table of all finals, each with Play Audio button
3. **Tones**: Same syllable (e.g., "ma") demonstrated with all 4 tones + pitch diagram
4. **Tone Pairs**: Common 2-syllable tone combinations with audio
5. **Tone Sandhi Rules**: 3rd tone sandhi, 不/一 tone changes, with examples
6. **Spelling Rules**: ü → u, y/w changes, with examples
7. **Interactive Quiz**: Random tone identification exercises

### Web Speech API Integration
- Reuse Phase 1 audio infrastructure (`lib/audio/` or similar)
- Polyfill: gracefully degrade if Web Speech API unavailable
- Mandarin voice selection: `speechSynthesis.getVoices().find(v => v.lang.startsWith('zh'))`

### UI States
- **Section view**: Content with Play Audio buttons per item
- **Quiz active**: Audio plays, 4 tone options, feedback on selection
- **Quiz complete**: Accuracy summary for this session
- **Audio unsupported**: "Audio not available on this browser" fallback text

### Types
**`types/tutorial.ts`**
```typescript
interface TutorialSection {
  id: 'initials' | 'finals' | 'tones' | 'tone-pairs' | 'sandhi' | 'spelling-rules'
  title: string
  content: TutorialItem[]
}

interface TutorialItem {
  display: string      // e.g., "b", "ma", "mā"
  pinyin: string
  audioText: string    // Text to pass to Web Speech API
}
```

---

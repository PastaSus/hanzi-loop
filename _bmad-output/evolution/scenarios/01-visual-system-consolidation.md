# Scenario: Visual System Consolidation — Icons, Design Tokens, Typography

## Target

Consolidate HanziLoop's split visual system into one coherent design language.
Today the app runs **two design languages in parallel**: an identity palette
(`--ink/--paper/--vermillion/--jade/--gold`) defined in `app/globals.css` that is
mostly orphaned, and stock Tailwind colors (`slate-*`, `red-500`, `amber-*`, `blue-*`)
used directly across every screen. Icons are raw unicode/emoji glyphs that render
inconsistently across platforms. Typography uses 293 inline `font-[...]` references
with no central scale.

**Goal:** One icon set, one semantic token system, one type scale — applied
consistently so the app reads as *intentional and Chinese-authentic* rather than
unfinished.

## Current State

- **Icons:** `components/layout/bottom-tab-bar.tsx:8-21` uses `◉ ☰ 📖 ◈ ⚙ 💬 ⌨ 🔤 🎧`;
  empty-state emoji (`📚`, `💬`, `⌨️`, `🎯`) and celebration emoji (`🔥`, `⭐`, `✨`) in
  streak-badge, stats-overview, goal-set-screen, streak-celebration, typing, conversation.
- **Colors:** 225+ direct usages of stock Tailwind palettes. Identity tokens
  (`--vermillion`, `--jade`, `--gold`, `--tone-1..5`) are defined but only
  sporadically used (e.g. `text-vermillion` in a few places, `--tone-*` in
  tone-indicator).
- **Typography:** 293 inline `font-['Inter']` / `font-['Noto_Sans_SC']` references.
  `globals.css` body fallback is `Arial`. No font-size/weight scale tokens.

## Desired State

- **Icons:** lucide-react installed; every emoji/unicode glyph replaced with a
  lucide icon. Consistent 1.5px stroke weight everywhere. Tab bar, empty states,
  celebration, and feature affordances all use the same icon language.
- **Tokens:** A complete semantic token system in `app/globals.css`:
  - Raw palette: ink, paper, vermillion, jade, gold + tone-1..5 (kept)
  - **Semantic roles:** `--color-bg`, `--color-surface`, `--color-border`,
    `--color-text`, `--color-text-muted`, `--color-primary`, `--color-accent`,
    `--color-success`, `--color-warning`, `--color-danger`, `--color-focus`
  - Feedback hues (success/warning/danger) derived from the identity palette
    where possible (jade=success, vermillion=danger, gold=warning), not stock colors
- **Typography:** Tailwind `font-sans` mapped to Inter, `font-display` to
  Noto Sans SC; a small set of text style utilities; remove inline font refs.
- **Every screen** reads the tokens — no stock `slate-*`/`red-500` orphan colors.

## User Journey

1. **Entry point:** User opens the app (bottom tab bar is the first frame).
2. **Before:** Emoji icons render differently per OS; vermillion active-tab accent
   sits on amber/cream surfaces with stock slate grays; screens feel generic.
3. **After:** Crisp lucide icons in a consistent weight; the identity palette
   carries surfaces, borders, text and accents; every screen is recognizably
   "HanziLoop" with the jade/vermillion/gold identity.
4. **Measurement:** App-wide grep for stock color classes returns ~0; all
   `font-[` references removed; icons imported from one library.

## Success Criteria

- `pnpm lint` and `pnpm test` pass with no regressions
- Zero emoji/unicode glyphs remain in components (lucide only)
- Zero stock Tailwind color classes remain (`slate-*`, `red-500`, `amber-*`, `blue-*`, etc.)
- Zero inline `font-[...]` references remain (tokenized typography)
- All existing tests pass unchanged (no behavior change)
- Dark mode still works (tokens resolve under `.dark`)

## Scope

**Pages affected:** All — app/ (14 routes), components/ (all feature folders),
layout, shared UI.

**Components touched:**
- `components/layout/bottom-tab-bar.tsx` — icon system, token colors
- `components/layout/streak-badge.tsx` — icon, token colors
- `components/ui/streak-celebration.tsx` — emoji → lucide
- `components/ui/tone-indicator.tsx` — tone token integration
- `components/ui/toast.tsx` — feedback token colors
- `components/dashboard/*` — token cards, progress bars, icons
- `components/review/*` — flashcard surfaces, rating-bar feedback colors
- `components/exercises/*` — cloze/typing surfaces, feedback colors
- `components/mock-test/*`, `components/grammar/*`, `components/reading/*`,
  `components/dictionary/*`, `components/conversation/*`, `components/onboarding/*`,
  `components/tutorial/*` — full token pass
- All `app/<route>/page.tsx` files — same

**New dependency:** `lucide-react`

**Data changes:** None. Pure UI/CSS refactor. No behavior or data model changes.

**Risk level:** **Low-Medium.** Visual-only, but wide surface area (~35 files,
250+ class-string edits). Managed by:
- Token system added first, then mass-replace color classes
- Tests + lint as safety net (behavior unchanged, so existing tests should pass)
- Incremental commits per area to keep diffs reviewable

## Out of Scope

- Layout/structural changes (nav position, page architecture)
- New features
- Typography redesign beyond tokenization (font choices stay Inter + Noto Sans SC)
- Logos / illustration / branding assets

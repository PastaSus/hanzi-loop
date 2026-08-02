# Visual System Consolidation — Update Specification

**Type:** Incremental Update (Systematic Refactor)
**Branch:** `refactor/visual-system-consolidation`
**Date:** 2026-08-02
**Source scenario:** `evolution/scenarios/01-visual-system-consolidation.md`

---

## Change Summary

Unify HanziLoop's split visual system into one coherent design language. Build a
complete semantic token system on the existing identity palette, migrate all
screens onto it, swap every emoji/unicode glyph for lucide-react icons, and
tokenize typography. Pure visual refactor — zero behavior or data changes.

---

## 1. Design Tokens (`app/globals.css`)

### Raw identity palette (KEPT — do not change values)

| Token | Value |
|-------|-------|
| `--ink` | `#0D0D0D` |
| `--paper` | `#F5F2EB` |
| `--vermillion` | `#E63946` |
| `--jade` | `#2A9D8F` |
| `--gold` | `#D4A574` |
| `--tone-1` | `#E63946` |
| `--tone-2` | `#E67E22` |
| `--tone-3` | `#27AE60` |
| `--tone-4` | `#2980B9` |
| `--tone-5` | `#95A5A6` |

### Semantic roles — Light mode

| Token | Value | Source |
|-------|-------|--------|
| `--color-bg` | `#F5F2EB` | paper |
| `--color-surface` | `#FFFFFF` | new |
| `--color-surface-muted` | `#F8F5EF` | new |
| `--color-border` | `#E8E2D6` | derived from paper |
| `--color-text` | `#0D0D0D` | ink |
| `--color-text-muted` | `#6F6B63` | new (warm neutral) |
| `--color-primary` | `#E63946` | vermillion |
| `--color-primary-strong` | `#C1121F` | derived (AA on white) |
| `--color-primary-soft` | `#FDE8EA` | derived |
| `--color-accent` | `#2A9D8F` | jade |
| `--color-success` | `#2A9D8F` | jade |
| `--color-success-soft` | `#E4F2F0` | derived |
| `--color-warning` | `#B7791F` | derived (AA on white; gold too light for text) |
| `--color-warning-soft` | `#FAF0E3` | derived |
| `--color-danger` | `#E63946` | vermillion |
| `--color-danger-soft` | `#FDE8EA` | derived |
| `--color-info` | `#2980B9` | tone-4 |
| `--color-focus` | `#2A9D8F` | jade |

### Semantic roles — Dark mode (`.dark` overrides)

| Token | Value |
|-------|-------|
| `--color-bg` | `#0D0D0D` |
| `--color-surface` | `#1A1A1A` |
| `--color-surface-muted` | `#202020` |
| `--color-border` | `#2E2E31` |
| `--color-text` | `#F5F2EB` |
| `--color-text-muted` | `#A8A29E` |
| `--color-primary` | `#E63946` |
| `--color-primary-strong` | `#F06068` |
| `--color-primary-soft` | `#3A1A1E` |
| `--color-accent` | `#35B3A3` |
| `--color-success` | `#35B3A3` |
| `--color-success-soft` | `#12332F` |
| `--color-warning` | `#D4A574` |
| `--color-warning-soft` | `#3A2E1E` |
| `--color-danger` | `#EF5353` |
| `--color-danger-soft` | `#3A1A1E` |
| `--color-info` | `#5AA7D4` |
| `--color-focus` | `#35B3A3` |

### `@theme inline` additions

```
--color-bg, --color-surface, --color-surface-muted, --color-border,
--color-text, --color-text-muted, --color-primary, --color-primary-strong,
--color-primary-soft, --color-accent, --color-success, --color-success-soft,
--color-warning, --color-warning-soft, --color-danger, --color-danger-soft,
--color-info, --color-focus
```

### Typography tokens

```
--font-sans: var(--font-geist-sans);   /* replaces font-['Inter'] */
--font-cn: 'Noto Sans SC', sans-serif; /* replaces font-['Noto_Sans_SC'] */
```

---

## 2. Icon Migration (lucide-react)

**New dependency:** `lucide-react`

### Mapping table

| Location | Current | lucide icon |
|----------|---------|-------------|
| Review tab | `◉` | `Layers` |
| Decks tab | `☰` | `LayoutGrid` |
| Dictionary tab | `📖` | `BookOpen` |
| Progress tab | `◈` | `TrendingUp` |
| Settings tab | `⚙` | `Settings` |
| More trigger | `⋯` | `Ellipsis` |
| Reading tab | `📖` | `BookMarked` |
| Grammar tab | `文` | `NotebookText` |
| Conversation tab | `💬` | `MessagesSquare` |
| Typing tab | `⌨` | `Keyboard` |
| Pinyin tab | `🔤` | `AudioLines` |
| Podcasts tab | `🎧` | `Headphones` |
| Streak badge | `🔥` | `Flame` |
| Stats streak | `🔥` | `Flame` |
| Celebration | `⭐ ✨ 🌟 💫 🎊 🎉` | `Sparkles` / `Star` |
| Onboarding goal | `🎯` | `Target` |
| Grammar empty | `📚` | `BookOpen` |
| Conversation empty | `💬` | `MessagesSquare` |
| Typing empty | `⌨️` | `Keyboard` |

**Icon styling conventions:**
- Tab bar icons: `size={18}`, `strokeWidth={1.75}` (slightly heavier for small sizes)
- Body/affordance icons: `size={16}`, `strokeWidth={2}`
- Decorative/empty-state icons: `size={24-32}`, `strokeWidth={1.5}`
- Current-tab icon inherits `text-primary`; inactive inherits `text-text-muted`

---

## 3. Component Changes

### BottomTabBar (`components/layout/bottom-tab-bar.tsx`)
- Replace `icon: string` glyphs with lucide component references
- Tab active color: `text-primary` (was `text-vermillion`)
- Inactive: `text-text-muted`
- Surface: `bg-surface` (was `bg-paper`), border `border-border` (was `border-amber-200`)

### Flashcard (`components/review/flashcard.tsx`)
- Surface: `bg-surface`, border `border-border`
- Character text: `text-text` (was `text-slate-900`)
- Definition: `text-text-muted`
- Default badge: `bg-success-soft text-success` (was `bg-green-100 text-green-700`)

### RatingBar (`components/review/rating-bar.tsx`)
- Feedback colors → semantic tokens:
  - Again → `bg-danger`
  - Hard → `bg-warning`
  - Good → `bg-success`
  - Easy → `bg-info`
- Hover/pressed states derived via token opacity/scale

### Dashboard (`components/dashboard/*`)
- Stats cards: `bg-surface`, border `border-border`
- Streak card accent: `--color-primary`/`--color-warning`
- XP card: `--color-success`
- Progress bars: `bg-surface-muted` track, `bg-success`/`bg-primary` fill

### Exercises, mock-test, reading, grammar, dictionary, conversation, tutorial, onboarding, podcasts
- Mass-replace stock color classes with semantic tokens per the table below

### Color class migration map (light / dark)

| Stock | Semantic replacement |
|-------|---------------------|
| `bg-white` / `bg-slate-800` (dark card) | `bg-surface` |
| `bg-slate-50` | `bg-surface-muted` |
| `bg-slate-100` (inactive pill) | `bg-surface-muted text-text-muted` |
| `text-slate-900` / `text-slate-100` | `text-text` |
| `text-slate-600/500/700` | `text-text-muted` |
| `text-slate-400` | `text-text-muted` (lower emphasis) |
| `border-slate-200/300` / `border-slate-700` (dark) | `border-border` |
| `border-amber-200` / `border-amber-700` | `border-border` |
| `bg-amber-50` / `bg-amber-900/20` | `bg-warning-soft` |
| `text-amber-700` / `text-amber-300` | `text-warning` |
| `border-amber-300/500` / `border-amber-600/800` | `border-warning` (or `border-warning-soft` for subtle) |
| `bg-green-500` / `bg-green-100` | `bg-success` / `bg-success-soft` |
| `text-green-700` | `text-success` |
| `bg-red-500` / `bg-red-100` / `bg-red-50` | `bg-danger` / `bg-danger-soft` |
| `text-red-600` / `text-red-400` | `text-danger` |
| `bg-blue-100` / `text-blue-700` | `bg-info-soft`? → use `--color-info` with opacity / `text-info` |
| `text-vermillion` (existing) | `text-primary` |

**Note:** tone-indicator keeps `--tone-1..5` (they are the identity for pinyin tones — no migration).

---

## 4. Responsive Behavior

No change. The refactor preserves all existing class structure, breakpoints, and
responsive patterns — only color/icon/typography values change. Verify at 375px,
768px, 1024px.

---

## 5. Acceptance Criteria (testable)

1. `pnpm lint` passes with no new errors
2. `pnpm test` passes — all existing tests unchanged and green
3. `grep` for emoji/unicode glyphs in `components/` and `app/` returns 0
   (excluding lucide `*Icon` usages)
4. `grep` for `font-[` returns 0
5. `grep` for stock Tailwind color classes (`slate-`, `gray-`, `red-500`, `orange-500`,
   `green-500`, `blue-500`, `amber-*` backgrounds/text) returns 0 except in
   `globals.css` token definitions
6. `lucide-react` is in `package.json` dependencies
7. Dark mode toggles correctly — `.dark` overrides resolve all semantic tokens
8. Tone indicator colors unchanged (`--tone-1..5`)

---

## Out of Scope (confirmed)

- Layout/structure changes → future Cycle 2 (recorded in design log)
- New features, data model changes
- Font choices (stays Geist + Noto Sans SC intent)
- Brand/logo assets

# Design Log — HanziLoop (Phase 8: Product Evolution)

> **Project:** hanzi-loop
> **Started:** 2026-08-02
> **Workflow:** wds-8-product-evolution

---

## Current

- **Cycle 2 — Layout pass (candidate):** if Cycle 1 results feel "meh", restructure
  layout/screens on the now-clean token canvas. Deliberately NOT merged into Cycle 1 so
  results stay attributable.

## Backlog

- Type scale + spacing utilities
- Component polish pass (rating-bar, dashboard cards, headers) — consumes tokens

## Completed

- **Palette shift (follow-up on Cycle 1):** primary moved from vermillion to violet
  (`#6D28D9` light / `#A78BFA` dark), keeping ink/paper/jade identity. Raw vermillion
  usages migrated to semantic roles — primary (CTAs, tabs, badges, fill-blanks) and
  danger (errors, incorrect feedback). `--cat-grammar` shifted to fuchsia so grammar
  sections stay distinct from primary actions. Committed `9338bbc`.

- **Cycle 1 — Visual System Consolidation** (branch `refactor/visual-system-consolidation`)
  - Scenario → `evolution/scenarios/01-visual-system-consolidation.md`
  - Spec → `evolution/specs/01-visual-system-consolidation.md`
  - **Icons:** lucide-react v1.28.0 added; all emoji/unicode glyphs replaced
    (16+ glyphs → FileText, Sparkles, AlertTriangle, Check, X, Volume2, Moon/Sun,
    Flag, Lightbulb, Trophy, Theater, BarChart3, Pause, ClipboardList, BookOpen, Target, etc.)
  - **Tokens:** semantic color roles added to `app/globals.css` (light `:root` + `.dark`
    overrides + `@theme inline`); 225+ stock Tailwind colors and 293 `font-[...]` refs migrated
  - **Category accents:** added `--cat-grammar` (violet) and `--cat-conversation` (cyan)
    tokens; used by grammar/conversation dashboard sections + word-breakdown object role
  - **Consistency fix:** card-row mastery status colors aligned to mastery-bar
    (New=neutral, Learning=info, Review=warning, Mastered=success)
  - **Acceptance:** lint — no new errors vs main (identical error set, all pre-existing);
    tests 402/402; emoji grep 0; `font-[` 0; stock colors 0; lucide-react in deps;
    dark mode verified; tone-1..5 unchanged
  - All Cycle-1 work committed incrementally on `refactor/visual-system-consolidation`

---

## Notes

- WDS `design-artifacts/` folders were empty stubs — prior design work lives in
  `_bmad-output/planning-artifacts/` (ux-design-specification.md, architecture.md,
  prds/, briefs/).
- All BMad epics 1-8 are `done`; this is the first post-launch improvement cycle.

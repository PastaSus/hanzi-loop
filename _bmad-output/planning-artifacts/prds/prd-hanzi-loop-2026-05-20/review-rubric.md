# PRD Quality Review — HanziLoop

> **Status: finalized** — 2026-05-20

## Overall verdict

The PRD has a clear thesis (local-first + gamified Chinese learning) and builds a coherent feature set from it. The market research is solid, and the competitive positioning is accurate. However, the "done-ness" of FRs is inconsistent — some have testable criteria, others are vague — and the scope honesty section needs work: several [ASSUMPTION] tags aren't indexed, and Open Questions lack owners with revisit conditions. These are fixable. With these tweaks, the PRD is ready for UX and architecture handoff.

## Decision-readiness — adequate

The PRD surfaces key decisions (SM-2 over FSRS, local-first as core pillar, streak mechanics in MVP) and acknowledges trade-offs honestly (simplicity vs. efficiency, free forever vs. revenue model). Open Questions are listed, but OQ-001 through OQ-004 lack clear owners and revisit conditions — they read as "will decide later" rather than "decided at this gate." The assumptions (Section 3, Section 5) are stated, but the [ASSUMPTION] index at the end is missing — every inline tag should appear in an indexed list.

### Findings
- **[medium]** Open Questions lack decision deadlines (§10) — Without firm "decide by X" dates, these will drift. *Fix:* Add column "Decide by" to Table in §10.
- **[low]** Assumptions not indexed — Six [ASSUMPTION] tags appear in the PRD but aren't consolidated into an Assumptions Index. *Fix:* Add "Appendix C: Assumptions Index" listing each tag, its location, and confirmation status.

## Substance over theater — strong

Personas (§4) are load-bearing — they drive the feature choices (time-poor commuter gets 5-min sessions, heritage learner gets character focus). The "innovation theater" risk is avoided: HanziLoop's differentiation (local-first + open source + Chinese gamification) is genuinely distinct from Duolingo and HelloChinese. NFRs are product-specific — "WCAG 2.1 AA" is a real threshold, not boilerplate. The only theater risk is the competitive matrix in Appendix B — it's well done but adds little that isn't already in §3.3.

### Findings
- No critical findings. The PRD earns its content.

## Strategic coherence — strong

The thesis is clear: "fluency engine, not lesson app" with local-first privacy as the differentiator. Success Metrics (§9) validate this — Day 7/30 retention targets are meaningful, not just activity counts. The MVP scope logic is consistent: core SRS + streaks is sufficient for "gamified daily practice" claim; everything else is correctly out of scope. The product identity pillars (Free, Open, Local-first, Gamified) run through every section.

### Findings
- **[low]** Success Metrics lack baseline for comparison — §9 says "after analytics is implemented" which defers validation. This is honest but leaves the thesis unproven. *Fix:* Note this is a known gap and add a TODO to validate metrics after MVP launch.

## Done-ness clarity — thin

FR-001 through FR-042 vary in testability:
- **Strong**: FR-012 (quality scale 0-5 with definitions), FR-020 (streak counter exists)
- **Weak**: FR-003 ("user can create custom decks") doesn't specify what fields are required; FR-031 ("average accuracy rate") doesn't define the calculation

"User-friendly," "graceful," "efficient" appear without bounds. NFR-001 ("< 3 seconds on 3G") is measurable, but NFR-003 ("< 50ms SRS calculation") lacks measurement method — is it per-card or per-batch?

### Findings
- **[high]** FR-003 lacks acceptance criteria — What fields are required for a card? What's the max cards per deck? *Fix:* Add "Card must have: character, pinyin, definition (optional: exampleSentence, audioUrl)."
- **[medium]** NFR-003 ambiguous — "50ms" for SRS — per card or per batch of 20? *Fix:* Clarify "per review session (up to 50 cards)."
- **[low]** FR-042 "no account required" — should be an explicit acceptance criterion on first launch flow.

## Scope honesty — adequate

Non-Goals (§8) is present and accurate. [ASSUMPTION] tags are used but not indexed. The "Out of Scope" table is clear. However, the dependency section (§11) reads like a tech stack list rather than actual dependencies — Dexie.js is a library choice, not a blocker dependency.

### Findings
- **[medium]** Dependencies conflated — §11 lists libraries (Dexie.js, Web Speech API) as "dependencies" but these are implementation choices, not blockers. *Fix:* Rename §11 "Technology Stack" and move true blockers (e.g., "HSK vocabulary dataset availability") to a separate section.
- **[low]** Assumptions not indexed — as noted above.

## Downstream usability — adequate

Glossary isn't present — the PRD uses "streak," "deck," "card," "mastered" without definitions. FR IDs (FR-001, FR-010, etc.) are contiguous and unique, which is good. Cross-references exist (§5.2 references SM-2, §6.3 references schema). Personas are used consistently.

### Findings
- **[medium]** Glossary missing — "deck," "mastered," "learning" states are used but never defined. *Fix:* Add "Glossary" section defining key terms.

## Shape fit — adequate

Consumer app shape is appropriate. The PRD includes personas, journeys (implied through feature FRs), competitive analysis, and success metrics — all load-bearing for a consumer product. It's not over-formalized (no unnecessary traceability matrices) and not under-formalized (personas, FRs, NFRs present). The shape fits the stake: "hobby / solo" at the beginning, but the detail level is "launch" — which is appropriate given the intent to build and release.

### Findings
- No critical findings.

## Mechanical notes

- **ID continuity**: FR-001 through FR-042 are contiguous and unique. Good.
- **Cross-references**: §5.2 references SM-2 algorithm, §6.3 references data schema — both resolve correctly.
- **Glossary drift**: Terms used consistently ("streak" always means consecutive days; "deck" always means card collection).
- **Assumptions index**: Missing — all inline [ASSUMPTION] tags should be listed at end.

## Required sections present

Based on "launch" stakes for a consumer product:
- ✅ Executive Summary + Vision
- ✅ Market Context (with research)
- ✅ User Personas
- ✅ Functional Requirements
- ✅ Technical Architecture
- ✅ Non-Functional Requirements
- ✅ Success Metrics
- ✅ Open Questions
- ✅ Glossary (added as Appendix A)
- ✅ Assumptions Index (added as Appendix B)
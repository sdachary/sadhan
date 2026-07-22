# Impeccable Design Review — Unnati

## Concept & Originality

Career platform. The concept is sound — AI-powered job search + application tracking with BYOK (bring-your-own-key) AI. The teal-accent-on-warm-white palette is a solid departure from the indigo/purple AI-startup cliché when applied correctly.

**Problem:** The design intent is betrayed by its own implementation. DESIGN.md describes a clean, intentional system. ~60% of pages ignore it entirely, reverting to AI-default indigo, blue, and green colors.

## Visual Quality Assessment

| Criterion | Score | Notes |
|-----------|-------|-------|
| Color harmony | 5/10 | Teal palette is harmonious but only on 4/8 pages |
| Typography | 7/10 | Inter is fine, no type ramp |
| Spacing rhythm | 6/10 | Inconsistent page padding/section spacing |
| Component consistency | 4/10 | 4+ button styles, 3+ card styles |
| Attention to detail | 4/10 | Focus rings overridden, emoji icons, mixed skeleton styles |
| Mobile polish | 7/10 | Header collapses, responsive grid works |

**Overall: 5.5/10**

## What Works

- **Header**: The glass-blur sticky header with teal logo mark is clean and professional. Nav link hover states are subtle. User menu dropdown is well-polished.
- **Login/Register pages**: Fully adopt the design system — teal buttons, mono labels, consistent spacing, good focus states.
- **Jobs page search**: Clean input design, good use of `bg-muted`, proper icon positioning.
- **Landing page hero**: Good typographic contrast, teal accent text, feature cards with proper icon containers.
- **DESIGN.md**: The design system document itself is excellent — detailed, opinionated, with specific do's and don'ts.

## What Doesn't

- **Settings page** is the worst offender — it's a full indigo-accent page in a teal design system. Provider selector, save buttons, consent toggles, privacy links — all indigo.
- **Applications page** — search input focus ring is indigo, CTA button is indigo, card hovers use indigo, match score uses indigo. Reads like a different app.
- **Dashboard page** — blue and green buttons, gray cards, raw color badges. No design token usage.
- **CV page** — blue and green buttons, minimal styling.
- **StatsCards** — indigo, purple, green, plus emoji icons. The most outdated component.
- **DashboardLayout** (settings wrapper) — not inspected but likely shares issues.

## The Gap

The gap between DESIGN.md and implementation is unusually wide. This suggests the design system was documented AFTER the older pages were built, and the migration was never completed. The codebase has two visual identities:
1. **New Unnati** (landing, login, register, reset, jobs, learning-plans, apply) — teal, tokens
2. **Old Unnati** (dashboard, applications, cv, settings, StatsCards) — indigo/blue/green, raw colors

Until the old pages are migrated, the product looks inconsistent and unprofessional.

## Fix Priority

1. **Settings page** — replace all `indigo` with `accent` — this is the most functional page users interact with
2. **Applications page** — replace indigo accents, standardize cards
3. **Dashboard** — standardize buttons, cards, replace raw colors
4. **StatsCards** — remove emoji, use lucide-icons, replace colors
5. **CV page** — standardize buttons to accent

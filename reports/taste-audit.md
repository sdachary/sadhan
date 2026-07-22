# Unnati — Design Taste Audit

**Score: 65/100**

---

## 1. Palette Integrity (10/20)

**Good:** `:root` tokens define a clean teal (#0a9484) on warm off-white (#fafafa) palette. The DESIGN.md correctly bans indigo/purple, AI-default gradients, and emoji icons.

**Bad — widespread violations:**

- `settings/page.tsx` — **6 occurrences** of `bg-indigo-600`, `focus:ring-indigo-500/50`, `text-indigo-500`. The AI settings provider selector, save button, consent toggles, and privacy links all use indigo instead of teal.
- `applications/page.tsx` — `focus:ring-indigo-500/20`, `bg-indigo-600`, `hover:border-indigo-500/50`, `text-indigo-400`. Search input, CTA buttons, card hovers, match scores.
- `dashboard/page.tsx` — `bg-blue-600`, `bg-green-600`, `text-blue-600`, `text-green-600`, `bg-blue-100`. Evaluation buttons, apply buttons, badges.
- `cv/page.tsx` — `bg-blue-600`, `bg-green-600` for generate/download buttons.
- `StatsCards.tsx` — `bg-indigo-600`, `bg-purple-500`, `bg-green-500`. Stat card color accents.
- **Emoji as icons** — StatsCards uses 📋, ⏳, 📅, 📬, 🔍, 📤, 👁️, 🎉, ❌, ⚠️ as feature icons, violating DESIGN.md's explicit ban.
- `bg-white` used in ~15+ places instead of `bg-background` — cards, sections, skeletons.

**Verdict:** The palette is well-defined but actively ignored by ~60% of pages. This is the single biggest design debt item.

---

## 2. Typography Execution (16/20)

**Good:** Inter via `next/font/google` in layout.tsx. `--font-display`, `--font-mono` CSS vars set correctly. `text-display` and `text-mono` utility classes in globals.css.

**Bad:**
- Font scale is inconsistent — headings mix `text-5xl`, `text-4xl`, `text-3xl`, `text-2xl` without a consistent type ramp.
- Some labels use `font-mono uppercase tracking-widest` (good) but many use raw `text-xs font-medium` without the mono/uppercase treatment.
- No type scale table in CSS — sizes are applied ad-hoc.

---

## 3. Component Consistency (12/20)

**Good:**
- Header uses `.glass-header`, teal logo, clean nav. ✅
- Login/register forms follow DESIGN.md button spec (8px radius, teal fill). ✅
- Jobs page uses design tokens for most elements. ✅

**Bad:**
- Cards are inconsistent: some use `rounded-xl bg-muted border border-border p-4`, others use `bg-white rounded-lg shadow-sm p-5`, still others use `border rounded-lg p-6`.
- Buttons vary wildly — 4 different button styles across pages: teal rounded-lg, indigo rounded-xl, blue rounded-lg, green rounded-lg.
- Search inputs inconsistent: jobs page uses `bg-muted outline-none`, applications page uses `focus:ring-indigo-500/20`, dashboard uses raw `border rounded-lg`.
- KanbanBoard and DashboardLayout not inspected but likely share the same inconsistency.

---

## 4. Whitespace & Layout (15/20)

- Max-w-7xl consistently used. ✅
- Page padding varies: `px-6 py-20` (landing), `p-6` (dashboard), `px-4 sm:px-6 lg:px-8 py-8` (applications), `px-6 py-8` (jobs), `p-6` (cv).
- Section spacing is inconsistent — the design calls for 48-80px but actual pages use `mb-8`, `mb-12`, `gap-6` arbitrarily.
- Landing page has good whitespace rhythm. Dashboard is cramped.

---

## 5. Design Tokens Adoption (7/20)

Pages categorized by token adoption:

| Page | Tokens Used | Raw Colors | Verdict |
|------|------------|------------|---------|
| Landing (`page.tsx`) | ✅ teal accent, muted, border | Minor `bg-white` | Good |
| Login / Register / Reset | ✅ Full token adoption | None | Excellent |
| Jobs | ✅ Mostly tokens | `bg-white` on cards | Good |
| Applications | ❌ | indigo, red, amber, purple, blue | Needs rewrite |
| Dashboard | ❌ | blue, green, gray, indigo | Needs rewrite |
| CV | ❌ | blue-600, green-600 | Needs rewrite |
| Settings | ❌ | indigo-600, indigo-500 | Needs rewrite |
| StatsCards | ❌ | slate, indigo, purple, green, emoji | Needs rewrite |

Only 4/8 pages use the design tokens. The 4 that don't are the most functional pages.

---

## 6. Polish & Details (5/20)

- Focus rings use accent token in globals.css ✅ but overridden by indigo rings in applications/settings pages ❌
- Hover transitions are inconsistent — some pages use `transition-colors`, some `transition-all`, some `hover:bg-gray-50`.
- Skeleton loaders use `bg-slate-200` in StatsCards vs `bg-muted` in jobs page — inconsistency.
- Error states use different patterns — some use `bg-red-500/10 border-red-500/30`, others use `bg-red-50 border-red-200`, others use `bg-danger/10`.
- Custom scrollbar styling exists ✅ but hover color changes to accent (a nice detail).

---

## Issues for Fixing

### P0 (visual bugs, brand violations)
1. Replace all `bg-indigo-*` / `text-indigo-*` / `focus:ring-indigo-*` with `bg-accent` / `text-accent` / `focus:ring-accent` in applications, settings, and StatsCards.
2. Replace all `bg-blue-6*`, `bg-green-6*` button colors with `bg-accent` in dashboard and CV pages.
3. Replace emoji icons in StatsCards with lucide-react equivalents.
4. Replace all `bg-white` with `bg-background` or `bg-muted` per DESIGN.md.

### P1 (consistency)
5. Standardize card styling across all pages to `bg-muted border border-border rounded-xl p-4/6`.
6. Standardize button styles — primary = `bg-accent text-accent-foreground rounded-lg`, ghost = `bg-muted text-muted-foreground`.
7. Unify search input styling — `bg-muted border-none outline-none` pattern from jobs page.
8. Replace `text-slate-*` / `text-gray-*` with `text-muted-foreground` across all old pages.

### P2 (polish)
9. Create a consistent type ramp and apply it.
10. Standardize error/success/loading state components.
11. Replace all `text-red-*`, `text-green-*`, `text-amber-*` colors with semantic tokens (`text-danger`, `text-success`, `text-warn`).

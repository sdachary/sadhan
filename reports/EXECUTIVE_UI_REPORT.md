# EXECUTIVE UI REPORT — Unnati

## Composite Score: 65/100

| Report | Score |
|--------|-------|
| Taste Audit | 65/100 |
| Impeccable Review | 55/100 |
| UX Pro Max | 63/100 |
| Anti-Slop | 60/100 |
| Premium Benchmark | 52/100 |
| **Composite** | **59/100** |

---

## Summary

Unnati has a **well-documented design system** (DESIGN.md) with a distinctive teal-on-warm-white palette, but **~60% of pages ignore it**, using AI-default indigo, blue, and green colors. The codebase is split between "New Unnati" (landing, auth, jobs — teal tokens) and "Old Unnati" (dashboard, applications, cv, settings — raw indigo/green/blue).

This is the largest gap between design intent and implementation across any of the audited repos so far.

---

## Critical Issues

### 1. Design Identity Split
4 of 8 major pages use indigo as accent instead of teal. Users navigating from Settings (indigo) → Jobs (teal) → Dashboard (indigo/blue/green) experience visual dissonance.

### 2. Emoji as Icons
StatsCards uses emoji as feature icons — a clear anti-pattern violating DESIGN.md's explicit ban.

### 3. Button Proliferation
4+ distinct button styles across the app. No shared button component.

### 4. Hardcoded Colors
~15+ instances of `bg-white`, `text-slate-*`, `text-gray-*`, `bg-indigo-*` bypassing theme tokens.

---

## Page-by-Page Breakdown

| Page | Design Tokens | Verdict |
|------|--------------|---------|
| Landing | ✅ Mostly | Clean, minor `bg-white` |
| Login | ✅ Full | Excellent — model page |
| Register | ✅ Full | Excellent |
| Reset Password | ✅ Full | Excellent |
| Jobs | ✅ Mostly | Good — minor `bg-white` |
| Applications | ❌ No | Indigo search, indigo button, indigo hovers |
| Dashboard | ❌ No | Blue/green buttons, gray colors, eval UI raw |
| CV | ❌ Partial | Blue/green buttons, sparse |
| Settings | ❌ No | Full indigo page |
| StatsCards | ❌ No | Indigo, purple, emoji |
| Learning Plans | N/A | Not inspected |
| Apply | N/A | Not inspected |

---

## Recommendation

**Fix the 4 old pages first.** Settings, Applications, Dashboard, and CV pages account for most of the visual debt. Once those are migrated, the app will feel like one product.

Estimated effort: **2-3 hours** for token migration + button standardization. No structural changes needed — purely CSS class replacements.

---

## Next Steps

1. Replace `bg-indigo-*` → `bg-accent`, `text-indigo-*` → `text-accent`, `focus:ring-indigo-*` → `focus:ring-accent` in settings, applications, dashboard, StatsCards
2. Replace `bg-blue-6*`, `bg-green-6*` buttons → `bg-accent` in dashboard and cv
3. Replace emoji icons → lucide-react in StatsCards
4. Replace `bg-white` → `bg-background`/`bg-muted` across all pages
5. Standardize card and button classes to match DESIGN.md specs

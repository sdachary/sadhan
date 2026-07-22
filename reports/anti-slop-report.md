# Anti-Slop Report — Unnati

## AI Slop Patterns Detected

### 🔴 Pattern 1: Indigo/Purple AI-Startup Color (CRITICAL)
**Files affected:** settings/page.tsx, applications/page.tsx, dashboard/page.tsx, StatsCards.tsx

The #1 AI-default color scheme — indigo accent (`#4648d4` equivalent) — is used across 4 major pages despite DESIGN.md explicitly banning it. This is the textbook AI-slop color choice that makes every startup look the same.

**Fix:** Replace every `bg-indigo-*`, `text-indigo-*`, `focus:ring-indigo-*` with the project's teal equivalents (`bg-accent`, `text-accent`, `focus:ring-accent`).

---

### 🔴 Pattern 2: Emoji as Feature Icons
**File:** StatsCards.tsx

```tsx
const STATUS_ICONS = { FOUND: '🔍', APPLIED: '📤', VIEWED: '👁️', ... };
// and in cards
{ icon: '📋', label: 'Applications', ... }
```

Design.md explicitly says "❌ No emoji as feature icons." This is a lazy pattern that looks unprofessional and fails on non-Apple platforms.

**Fix:** Replace with lucide-react icons (Search, Send, Eye, Calendar, CheckCircle, XCircle).

---

### 🔴 Pattern 3: Hardcoded Tailwind Colors Bypassing Theme Tokens
**Files affected:** settings/page.tsx, applications/page.tsx, dashboard/page.tsx, cv/page.tsx, StatsCards.tsx

DESIGN.md: "❌ No hardcoded Tailwind colors that bypass the theme tokens." Yet the codebase has:
- `text-slate-900`, `text-slate-500`, `bg-slate-200` in StatsCards
- `text-gray-500`, `bg-gray-50`, `text-gray-600` in dashboard
- `bg-emerald-500/10 text-emerald-600` in settings
- `bg-blue-600`, `bg-green-600` in cv/dashboard

**Fix:** Replace with `text-foreground`, `text-muted-foreground`, `bg-muted`, `bg-success`, `bg-accent` etc.

---

### 🟡 Pattern 4: Multiple Button Styles
The codebase has at least 4 distinct button patterns:
1. `bg-accent text-accent-foreground rounded-lg` (correct)
2. `bg-indigo-600 text-white rounded-xl` (settings page)
3. `bg-blue-600 text-white rounded-lg` (dashboard, cv)
4. `bg-green-600 text-white rounded-lg` (cv download, dashboard apply)

This is the "copy-paste button" slop pattern — each developer added a button without checking existing conventions.

---

### 🟡 Pattern 5: Inconsistent Card Styles
3+ card variants:
1. `bg-muted rounded-lg border border-border p-4` (applications)
2. `bg-white rounded-lg shadow-sm p-5` (jobs, dashboard)
3. `bg-white rounded-xl p-8 border border-border` (landing)
4. `bg-white rounded-lg shadow-sm p-6` (StatsCards)

---

### 🟢 Pattern 6: Google Fonts @import (Ghost — Already Clean)
The DESIGN.md notes "The Google Fonts `@import` in globals.css should be removed" but currently globals.css has NO `@import` for fonts — fonts load via `next/font` in layout.tsx. ✅ Already fixed.

---

## Slop Score: 6/10 (higher = less sloppy)

| Pattern | Severity | Status |
|---------|----------|--------|
| Indigo color | 🔴 Critical | 4 files affected |
| Emoji icons | 🔴 Critical | 1 file |
| Hardcoded colors | 🔴 Critical | 5 files |
| Multiple button styles | 🟡 Moderate | 4+ variants |
| Multiple card styles | 🟡 Moderate | 4 variants |
| Font loading | ✅ Clean | Fixed |

## Action Items
1. Replace indigo → accent across 4 files
2. Replace emoji with lucide-icons in StatsCards
3. Replace hardcoded Tailwind colors with tokens across 5 files
4. Standardize button and card patterns to match DESIGN.md

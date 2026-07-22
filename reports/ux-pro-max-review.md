# UX Pro Max Review — Unnati

## UX Heuristic Evaluation

### 1. Visibility of System Status (7/10)
- Loading skeletons exist on jobs, applications pages ✅
- StatsCards has animated counters ✅ but uses `setInterval` with fixed steps (30 steps over 1000ms) which feels mechanical
- AI evaluation has clear loading/saving states ✅
- Toast/feedback messages are inconsistent — some use inline banners, some use styled alerts
- No progress indication for multi-step operations (e.g., job search aggregator)

### 2. Match Between System & Real World (8/10)
- Career terminology is appropriate: "Discovery", "Career Assets", "Learn" ✅
- Status labels (FOUND, APPLIED, INTERVIEW, OFFER, REJECTED) match real pipeline ✅
- Salary ranges, location filters use standard conventions ✅

### 3. User Control & Freedom (7/10)
- Forgot password flow is straightforward ✅
- Account deletion has proper confirmation ("type DELETE") ✅
- No "undo" for status changes on Kanban — once changed, the only recovery is manual re-selection
- No bulk operations for applications

### 4. Consistency & Standards (4/10) ⚠️
**Major problem.** The app has two visual languages:
- Teal token-based design (landing, auth, jobs)
- Indigo/blue/green raw-color design (dashboard, applications, cv, settings)

Button styles vary across 4+ variants. Card styles vary across 3+ variants. Search inputs vary. Status badges vary. This is the lowest-scoring heuristic.

### 5. Error Prevention (6/10)
- Form validation exists on login/register ✅
- Empty states for applications, jobs search results ✅
- Error boundaries on key routes ✅
- API error handling with retry buttons ✅
- No input validation feedback on job search (no character count, no min query length indicator)

### 6. Recognition Rather Than Recall (8/10)
- Navigation is persistent and clear ✅
- Auth state preserved across page navigation ✅
- Recent scans visible on dashboard ✅
- Tab labels are descriptive ✅

### 7. Flexibility & Efficiency (6/10)
- Keyboard shortcut: Enter triggers search on jobs page ✅
- No keyboard shortcuts for power users
- No saved searches or filters persistence
- BYOK AI model is powerful but requires manual key entry — no demo/trial mode

### 8. Aesthetic & Minimalist Design (5/10)
- Inconsistent designs across pages creates visual noise
- Landing page is clean and minimal ✅
- Dashboard is cluttered with raw colored buttons and badges
- Settings page has 5 provider buttons, 3 form fields, 2 action buttons, plus consent toggles — too many elements without grouping
- Accordions on dashboard evaluation result are well done ✅

### 9. Help Users Recognize, Diagnose, Recover (7/10)
- Error boundary pages exist ✅
- Network errors display inline with retry ✅
- Guide page exists with usage documentation ✅
- No contextual help tooltips or onboarding hints for first-time users

### 10. Accessibility (5/10)
- Focus rings defined in globals.css ✅ but overridden with indigo rings on 2 pages ❌
- No `aria-label` on icon-only buttons in some places (notification bell has it ✅, user menu toggle has it ✅)
- Color contrast: teal on white needs checking (WCAG AA for body text)
- No skip-to-content link
- Keyboard navigation works for most interactive elements
- No dark mode support

## UX Score: 63/100

## Key UX Issues

1. **Visual inconsistency** is the #1 UX problem — users perceive the app as unfinished
2. **Settings page overload** — too many providers, models, toggles without progressive disclosure
3. **No onboarding flow** (the onboarding directory exists — how is it triggered?)
4. **No demo mode** — users must bring their own API key before any AI feature works
5. **Dashboard is noisy** — raw colored elements compete for attention

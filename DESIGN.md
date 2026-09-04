# Sadhan

> Category: Career Platform
> Modern professional job-search and career-acceleration platform.
> Replace AI-default indigo with distinctive teal; eliminate generic Tailwind slop.

## Visual Theme & Atmosphere
Clean, professional, purposeful. A career platform should feel like a well-organized workspace — calm, capable, and slightly aspirational. Light airy background with enough contrast to read easily on bright office monitors. Teal accent for growth-forward energy without the AI-startup purple cliché.

## Color Palette & Roles
- **Background:** `#fafafa` (warm off-white) — was `#fcf8ff` (lavender tint, too cool)
- **Foreground:** `#111111` (near-black) — text, headings
- **Muted:** `#f5f5f5` (slightly warm grey) — card alt, section backgrounds
- **Muted-foreground:** `#525252` — secondary text, captions
- **Accent:** `#0a9484` (deep teal) — was `#4648d4` (AI-default indigo). Primary CTAs, links, badges
- **Accent-foreground:** `#ffffff`
- **Accent soft:** `#e6f7f5` — badge/chip backgrounds
- **Border:** `#e5e5e5` — card outlines, dividers
- **Border-light:** `#f0f0f0` — lighter dividers
- **Success:** `#16a34a`, **Warn:** `#d97706`, **Danger:** `#dc2626`
- Never pure black `#000`; never pure white `#fff`.

## Typography Rules
- **Display / Sans headings:** `'Inter', -apple-system, system-ui, sans-serif` — weight 600, letter-spacing -0.02em
- **Body:** `'Inter', -apple-system, system-ui, sans-serif` — weight 400, line-height 1.6
- **Mono:** `'JetBrains Mono', ui-monospace, monospace` — code, technical data
- Scale (px): 12 · 14 · 16 · 20 · 24 · 32 · 36 · 48
- Line-height: 1.6 for body, 1.2 for headings
- Letter-spacing: display ≥32px: -0.02em to -0.03em; body: 0; uppercase labels: 0.06em to 0.1em
- ALL CAPS labels (badges, section headers) require `tracking-wider` (min 0.05em)

## Component Stylings
- **Buttons:** 8px radius, 10px vertical / 22px horizontal padding. Primary = teal fill, white label. Ghost = muted bg + muted-foreground text.
- **Cards:** white bg, 1px border, 12px radius, 16–20px internal padding. Hover: subtle shadow lift, no border accent.
- **Inputs:** muted bg, 1px border, 8px radius, 10px vertical padding, 14px font. Focus: 2px accent ring.
- **Links:** accent color, no underline by default, underline on hover.
- **Badges:** 4px radius, 6px horizontal / 2px vertical padding, 11px font, weight 600. Variants: teal (info), green (success), amber (warn), red (danger).
- **Progress:** 8px height, full radius, muted bg, accent fill.

## Layout Principles
- Max-width 1200px (`max-w-7xl`), centered with 24px horizontal padding.
- Header: sticky, glass-blur effect, 60–64px height. Nav in single line.
- Dashboard: sidebar 220px (desktop), stacked (mobile).
- Sections: 48–80px bottom spacing.
- Use whitespace as separator. Avoid repetitive card grids.

## Depth & Elevation
- **Flat:** default cards — 1px border, `shadow-sm: 0 1px 2px rgba(0,0,0,0.05)`.
- **Hover:** `shadow-md: 0 4px 6px -1px rgba(0,0,0,0.1)`, `translateY(-1px)`.
- **Modal:** overlay with backdrop blur, centered card.
No neumorphism, no glassmorphism (except header).

## Do's and Don'ts
- ✅ Teal accent on primary CTAs only. Max 2 accent elements per screen.
- ✅ Progress bars and badges for status indicators.
- ✅ Use CSS variable tokens for all colors — avoid hardcoded Tailwind colors (`text-slate-900`, `bg-indigo-50`, etc.)
- ❌ No left-border accent on cards.
- ❌ No two-stop "trust" gradients (purple→blue, blue→cyan).
- ❌ No emoji as feature icons.
- ❌ No Inter as the ONLY font choice without consideration of alternatives.
- ❌ No Google Fonts `@import` — use `next/font/google` in layout.
- ❌ No hardcoded Tailwind colors that bypass the theme tokens.
- ❌ No more than 2 accent-colored elements per screen.

## Responsive Behavior
- **Desktop ≥ 1024px:** header nav visible, sidebar visible, multi-column layouts.
- **Tablet 768–1023px:** sidebar collapses, nav condenses.
- **Phone < 768px:** single column, hamburger nav, 16px padding.
- Fonts: minimum 16px on inputs to prevent iOS zoom.

## Agent Prompt Guide
- The accent is `#0a9484` (teal), NOT indigo/purple. Do not reintroduce indigo.
- Use `bg-background text-foreground` for page backgrounds, not `bg-white`.
- Badges and status indicators use semantic color tokens — not raw hex or Tailwind utility colors.
- Avoid the three-equal-card layout for feature sections. Vary widths, add images, alternate layouts.
- The Google Fonts `@import` in globals.css should be removed — fonts load via `next/font` in layout.tsx.
- All Tailwind utility colors should prefer theme tokens: `bg-accent`, `text-muted-foreground`, `border-border`, not `bg-indigo-600`, `text-slate-500`, `border-slate-200`.

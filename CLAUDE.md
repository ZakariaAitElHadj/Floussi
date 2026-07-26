# Project: Expenses — Personal Tracker

## What this is
A personal expense tracker built by Zakaria Ait El Hadj (.NET Full Stack Developer,
Casablanca, Morocco) for two purposes:
1. **Daily personal use** — this is meant to actually replace a manual/localStorage
   tracker he used before.
2. **Portfolio piece** — it needs to demonstrate real full-stack skills (auth,
   database design, RLS security, not just CRUD) alongside his existing .NET/SQL
   Server background, since his other public project (OneSecMotion) only shows
   frontend/static work.

Treat both goals as equally real: features should be genuinely useful day-to-day,
and code quality/architecture should be something he'd be comfortable pointing a
recruiter at.

## Stack
- Next.js 14 (App Router), TypeScript, Tailwind CSS
- Supabase: Postgres database + Auth (Google OAuth via `@supabase/supabase-js`,
  client-side only — no custom backend server, no Next.js API routes for data,
  Supabase's auto-generated REST layer is called directly from client components)
- Deployed on Vercel

## Why Supabase over Firebase
Deliberately chosen (over Firebase) because it's Postgres — closer to his SQL
Server background than a NoSQL store, and lets the portfolio narrative say
"designed a relational schema with RLS" rather than "used a NoSQL document store."
Keep that in mind if suggesting alternatives — don't casually swap this out.

## Data model (see `supabase/schema.sql`)
- `user_settings` (user_id PK, salary, savings_goal, currency)
- `categories` (id, user_id, name, emoji, color, budget)
- `expenses` (id, user_id, category_id nullable, name, amount, expense_date, created_at)

All three tables have Row Level Security enabled with policies scoping every
row to `auth.uid() = user_id`. This is load-bearing for the security story —
any new table or query must respect this pattern, not bypass it with a service
role key or similar.

## Key architectural decisions (don't undo these without discussion)
- **Month handling uses string keys, not `Date` math.** `expense_date` is stored
  as an ISO date string (`YYYY-MM-DD`). Month identity is derived by slicing the
  first 7 characters (`lib/expenseCalc.ts: monthKeyOf`), never via
  `new Date(str).getMonth()`, because that path already caused a timezone bug
  where late-night expenses could land in the wrong month depending on the
  browser's local timezone. Any new "which month is this in" logic must go
  through `lib/expenseCalc.ts` helpers.
- **No default categories are silently seeded anymore.** First-time users (or
  anyone who deletes down to zero categories) land on `CategoryOnboarding.tsx`,
  which offers 8 presets (checkbox + editable budget each) plus the ability to
  add custom categories, or continue with none. This was a deliberate change
  from an earlier version that auto-inserted 5 categories with no user choice —
  don't reintroduce silent auto-seeding.
- **Budgets are editable inline**, not just at category creation (click-to-edit
  pattern in `CategoryBreakdown.tsx` → `CategoryRow`).
- **Shared components over duplicated logic**: `ExpenseListTable.tsx` (search /
  sort / delete / CSV export) is reused by `ExpenseLog.tsx` (quick filters:
  today/week/month/all) and `History.tsx` (arbitrary month browsing). Don't
  fork a one-off list view — extend the shared table's props instead.

## Design system
Dark navy/amber/teal palette, matching Zakaria's portfolio site so the two feel
like one body of work:
- Background `#0E1420`, panels `#141B29` / `#182236`, borders `#2A3547` / `#1E2739`
- Text `#E7ECF3` (ink), `#8A94A6` (muted), `#5C6579` (faint)
- Accents: amber `#E3A542` (primary/warm), teal `#4FD1C5` (secondary/interactive),
  blue `#5B8DEF`, danger `#E3696B`
- Fonts: Space Grotesk (display/headings), Inter (body), JetBrains Mono
  (labels, tags, numbers, anything code-adjacent)
- Tailwind theme extended with these as named colors (`bg`, `panel`, `panelAlt`,
  `border`, `borderSoft`, `ink`, `muted`, `faint`, `amber`, `teal`, `blue`,
  `danger`) — use those tokens, don't hardcode hex values in new components.
- Reusable CSS classes in `app/globals.css`: `.card`, `.pill`, plus base
  `input`/`select` styling. Reuse these rather than restyling from scratch.

## Feature set as it stands today
- Google sign-in (Supabase Auth, PKCE, client-side)
- Category onboarding (pick/skip defaults, set budgets, add custom, on first
  run or whenever categories hit zero)
- Home: salary, this-month spend, remaining, % used, quick-add form, recent
  expenses (auto rolls to new month with no manual reset)
- Log: full history filtered by today/week/month/all, search by name, sort by
  date/amount, CSV export, delete
- History: browse any past month (prev/next nav or dropdown), full totals +
  category breakdown + expense list for that month
- Compare: pick any two months, see total delta (%) and a full
  category-by-category comparison table with per-category deltas
- Categories: add/delete, inline budget editing, spend-vs-budget progress bars
- Settings: salary, savings goal, currency

## Known gaps / good next steps (ask before assuming priority)
- Recurring/subscription expenses (auto-log monthly)
- Multi-currency support (currently a single free-text currency field)
- Data viz beyond simple bars (e.g. a real chart library) for History/Compare
- Editing an existing expense (currently only add + delete, no update)
- Mobile PWA install support (the earlier localStorage version of this app was
  a PWA on his phone — bringing that back, or building toward it, is a live
  interest, not just a nice-to-have)

## How Zakaria works / preferences
- Comfortable in C#/.NET as primary background; React/Next/TypeScript is his
  secondary but real stack (used professionally at Sogelease and Ark-X).
- Prefers everything actually verified before being handed off — builds should
  be run (`npm install`, `tsc --noEmit`, `next build`) before saying something
  is done, not just written and assumed correct.
- Wants explanations that connect technical choices back to the portfolio
  narrative when relevant (e.g. "why Postgres over Firebase") — he's actively
  job-hunting/EU-relocation-focused, so decisions sometimes carry a "how does
  this read to a recruiter" dimension, not just technical merit.
- Deploys via Vercel + Supabase free tiers; assume no paid infra unless he says
  otherwise.

## Setup
Full walkthrough is in `README.md` (Supabase project creation, Google OAuth
config, env vars, Vercel deploy). Read it before assuming how auth/env is wired.

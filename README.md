# Expenses — Personal Tracker

A personal expense tracker with Google sign-in and Postgres storage via Supabase.
Next.js 14 (App Router) + TypeScript + Tailwind + Supabase.

Each user only ever sees their own data (enforced at the database level with
Row Level Security), so this is safe to deploy publicly and actually use daily.

## 1. Create the Supabase project

1. Go to [supabase.com](https://supabase.com) → New project (free tier is enough).
2. Once it's created, open **SQL Editor** → New query, paste the contents of
   `supabase/schema.sql`, and run it. This creates the three tables and their
   security policies.
3. Go to **Project Settings → API**. Copy the **Project URL** and the
   **anon public key** — you'll need both in step 3.

## 2. Enable Google sign-in

1. In Supabase: **Authentication → Providers → Google** → toggle it on.
2. You need a Google OAuth Client ID/Secret:
   - Go to [Google Cloud Console](https://console.cloud.google.com/apis/credentials)
   - Create an **OAuth client ID** (type: Web application)
   - Under **Authorized redirect URIs**, add the callback URL Supabase shows
     you on that same Providers page (looks like
     `https://YOUR-PROJECT-REF.supabase.co/auth/v1/callback`)
   - Copy the generated **Client ID** and **Client Secret** back into the
     Supabase Google provider settings, then save.
3. In Supabase: **Authentication → URL Configuration**, set:
   - **Site URL**: your deployed app URL (e.g. `https://your-app.vercel.app`)
   - **Redirect URLs**: add `https://your-app.vercel.app/auth/callback`
     (and `http://localhost:3000/auth/callback` for local testing)

## 3. Configure the app

```bash
cp .env.local.example .env.local
```

Fill in `.env.local` with the Project URL and anon key from step 1.

## 4. Run locally

```bash
npm install
npm run dev
```

Open [http://localhost:3000](http://localhost:3000) and sign in with Google.

## 5. Deploy (Vercel)

1. Push this folder to a new GitHub repo.
2. Go to [vercel.com/new](https://vercel.com/new), import the repo.
3. In the Vercel project's **Environment Variables**, add
   `NEXT_PUBLIC_SUPABASE_URL` and `NEXT_PUBLIC_SUPABASE_ANON_KEY`.
4. Deploy. Once you have the live URL, go back to Supabase's
   **Authentication → URL Configuration** and update the Site URL / Redirect
   URLs to match your real Vercel domain (not localhost).

## What it does

- **Onboarding** — on first sign-in (or any time you end up with zero
  categories), you get a setup screen with 8 sensible default categories,
  each with a checkbox and a budget field. Uncheck the ones you don't want,
  set budgets for the ones you keep, and add your own custom categories right
  there too. Nothing is forced on you — you can also continue with none and
  add categories later.
- **Home** — salary, monthly spend, remaining balance, % used, quick add form,
  recent expenses. The current month is always computed live from today's date,
  so it rolls over automatically at midnight on the 1st — nothing to reset by hand.
- **Log** — full expense history, filterable by today / this week / this month / all,
  searchable by name, sortable by date or amount, deletable, exportable to CSV.
- **History** — browse any past month with prev/next navigation or a direct month
  picker. Shows that month's total, expense count, full category breakdown with
  bars, and its own searchable/exportable expense list.
- **Compare** — pick any two months (not just adjacent ones) and see a full
  side-by-side: total spent in each, the % change, and a category-by-category
  table with spend in both months and an up/down delta per category.
- **Categories** — spend vs. budget per category with progress bars, add/delete
  categories any time, and click any budget number to edit it inline.
- **Settings** — salary, savings goal, currency.

## Notes for the portfolio write-up

- Auth: Supabase Auth (Google OAuth, PKCE flow handled client-side by `@supabase/supabase-js`).
- Data: Postgres via Supabase, with Row Level Security policies scoping every
  query to `auth.uid()` — no user can read or write another user's rows, even
  if they tried to call the API directly.
- Month handling is done with a `"YYYY-MM"` key derived by string-slicing the
  stored `expense_date`, rather than `Date.getMonth()`, to avoid timezone-shift
  bugs where a date near midnight could silently land in the wrong month.
- No custom backend server needed — Supabase's auto-generated REST layer over
  Postgres is called directly from the client, which is a legitimate,
  production-used pattern (not a shortcut).

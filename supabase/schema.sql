-- Run this in Supabase: Dashboard → SQL Editor → New query → paste → Run

create table if not exists user_settings (
  user_id uuid primary key references auth.users(id) on delete cascade,
  salary numeric not null default 0,
  savings_goal numeric not null default 0,
  currency text not null default 'MAD'
);

create table if not exists categories (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  name text not null,
  emoji text not null default '🏷️',
  color text not null default '#4FD1C5',
  budget numeric not null default 0,
  created_at timestamptz not null default now()
);

create table if not exists expenses (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  category_id uuid references categories(id) on delete set null,
  name text not null,
  amount numeric not null,
  expense_date date not null default current_date,
  created_at timestamptz not null default now()
);

-- Row Level Security: every user can only ever see/edit their own rows
alter table user_settings enable row level security;
alter table categories enable row level security;
alter table expenses enable row level security;

create policy "own settings" on user_settings
  for all using (auth.uid() = user_id) with check (auth.uid() = user_id);

create policy "own categories" on categories
  for all using (auth.uid() = user_id) with check (auth.uid() = user_id);

create policy "own expenses" on expenses
  for all using (auth.uid() = user_id) with check (auth.uid() = user_id);

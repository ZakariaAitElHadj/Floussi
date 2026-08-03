-- Run this in Supabase: Dashboard → SQL Editor → New query → paste → Run

create table if not exists user_settings (
  user_id uuid primary key references auth.users(id) on delete cascade,
  salary numeric not null default 0 check (salary >= 0),
  savings_goal numeric not null default 0 check (savings_goal >= 0),
  currency text not null default 'MAD',
  updated_at timestamptz not null default now()
);

create table if not exists categories (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  name text not null check (trim(name) <> ''),
  emoji text not null default '🏷️',
  color text not null default '#4FD1C5',
  budget numeric not null default 0 check (budget >= 0),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists recurring_expenses (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  category_id uuid references categories(id) on delete set null,
  name text not null check (trim(name) <> ''),
  amount numeric not null check (amount > 0),
  day_of_month int not null check (day_of_month between 1 and 28),
  active boolean not null default true,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists expenses (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  category_id uuid references categories(id) on delete set null,
  recurring_expense_id uuid references recurring_expenses(id) on delete set null,
  name text not null check (trim(name) <> ''),
  amount numeric not null check (amount > 0),
  expense_date date not null default current_date,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create unique index if not exists expenses_recurring_unique on expenses (recurring_expense_id, expense_date) where recurring_expense_id is not null;

create or replace function update_updated_at()
returns trigger as $$
begin
  new.updated_at = now();
  return new;
end;
$$ language plpgsql;

create trigger update_user_settings_updated_at
before update on user_settings
for each row execute function update_updated_at();

create trigger update_categories_updated_at
before update on categories
for each row execute function update_updated_at();

create trigger update_recurring_expenses_updated_at
before update on recurring_expenses
for each row execute function update_updated_at();

create trigger update_expenses_updated_at
before update on expenses
for each row execute function update_updated_at();

-- Row Level Security: every user can only ever see/edit their own rows
alter table user_settings enable row level security;
alter table categories enable row level security;
alter table expenses enable row level security;
alter table recurring_expenses enable row level security;

create policy "own settings" on user_settings
  for all using (auth.uid() = user_id) with check (auth.uid() = user_id);

create policy "own categories" on categories
  for all using (auth.uid() = user_id) with check (auth.uid() = user_id);

create policy "own expenses" on expenses
  for all using (auth.uid() = user_id) with check (auth.uid() = user_id);

create policy "own recurring expenses" on recurring_expenses
  for all using (auth.uid() = user_id) with check (auth.uid() = user_id);

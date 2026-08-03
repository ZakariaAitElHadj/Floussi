export type Category = {
  id: string;
  user_id: string;
  name: string;
  emoji: string;
  color: string;
  budget: number;
  created_at: string;
};

export type Expense = {
  id: string;
  user_id: string;
  category_id: string | null;
  recurring_expense_id?: string | null;
  name: string;
  amount: number;
  expense_date: string; // ISO date, e.g. 2026-07-19
  created_at: string;
};

export type RecurringExpense = {
  id: string;
  user_id: string;
  category_id: string | null;
  name: string;
  amount: number;
  day_of_month: number;
  active: boolean;
  created_at: string;
};

export type UserSettings = {
  user_id: string;
  salary: number;
  savings_goal: number;
  currency: string;
};

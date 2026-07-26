import type { Category, Expense } from "@/lib/types";

/** "2026-07-19" -> "2026-07" (string slicing avoids timezone parsing bugs) */
export function monthKeyOf(dateStr: string): string {
  return dateStr.slice(0, 7);
}

export function currentMonthKey(): string {
  const now = new Date();
  return `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, "0")}`;
}

/** Shift a "YYYY-MM" key by `delta` months (can be negative). */
export function shiftMonthKey(key: string, delta: number): string {
  const [y, m] = key.split("-").map(Number);
  const d = new Date(y, m - 1 + delta, 1);
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}`;
}

const MONTH_NAMES = [
  "January", "February", "March", "April", "May", "June",
  "July", "August", "September", "October", "November", "December",
];

/** "2026-07" -> "July 2026" */
export function monthLabel(key: string): string {
  const [y, m] = key.split("-").map(Number);
  return `${MONTH_NAMES[m - 1]} ${y}`;
}

/** All distinct months that have at least one expense, newest first, plus the current month. */
export function listAvailableMonths(expenses: Expense[]): string[] {
  const set = new Set<string>(expenses.map((e) => monthKeyOf(e.expense_date)));
  set.add(currentMonthKey());
  return Array.from(set).sort((a, b) => (a < b ? 1 : -1));
}

export function expensesForMonth(expenses: Expense[], key: string): Expense[] {
  return expenses.filter((e) => monthKeyOf(e.expense_date) === key);
}

export function totalForMonth(expenses: Expense[], key: string): number {
  return expensesForMonth(expenses, key).reduce((s, e) => s + Number(e.amount), 0);
}

export type CategoryTotal = {
  category: Category | null;
  spent: number;
};

/** Spend per category for a given month, including categories with zero spend. */
export function categoryTotalsForMonth(
  expenses: Expense[],
  categories: Category[],
  key: string
): CategoryTotal[] {
  const monthExpenses = expensesForMonth(expenses, key);
  const totals = new Map<string, number>();
  let uncategorized = 0;

  monthExpenses.forEach((e) => {
    if (e.category_id) {
      totals.set(e.category_id, (totals.get(e.category_id) ?? 0) + Number(e.amount));
    } else {
      uncategorized += Number(e.amount);
    }
  });

  const rows: CategoryTotal[] = categories.map((c) => ({
    category: c,
    spent: totals.get(c.id) ?? 0,
  }));

  if (uncategorized > 0) {
    rows.push({ category: null, spent: uncategorized });
  }

  return rows.sort((a, b) => b.spent - a.spent);
}

"use client";

import { useMemo, useState } from "react";
import ExpenseListTable from "@/components/ExpenseListTable";
import {
  categoryTotalsForMonth,
  currentMonthKey,
  expensesForMonth,
  listAvailableMonths,
  monthLabel,
  totalForMonth,
} from "@/lib/expenseCalc";
import type { Category, Expense } from "@/lib/types";

export default function History({
  expenses,
  categories,
  currency,
  onChanged,
}: {
  expenses: Expense[];
  categories: Category[];
  currency: string;
  onChanged: () => void;
}) {
  type View = "week" | "month" | "all";
  const [view, setView] = useState<View>("week");
  const [hasInteracted, setHasInteracted] = useState(false);
  const months = useMemo(() => listAvailableMonths(expenses), [expenses]);
  const [selected, setSelected] = useState(currentMonthKey());

  const idx = months.indexOf(selected);
  const canGoOlder = idx < months.length - 1;
  const canGoNewer = idx > 0;

  const monthExpenses = useMemo(
    () => expensesForMonth(expenses, selected),
    [expenses, selected]
  );
  const weekExpenses = useMemo(() => {
    const now = new Date();
    const start = new Date(now);
    start.setDate(now.getDate() - 6);
    start.setHours(0, 0, 0, 0);
    return expenses.filter((e) => {
      const d = new Date(e.expense_date + "T00:00:00");
      return d >= start && d <= now;
    });
  }, [expenses]);

  const visibleExpenses = useMemo(() => {
    if (view === "week") return weekExpenses;
    if (view === "month") return monthExpenses;
    return expenses;
  }, [view, weekExpenses, monthExpenses, expenses]);

  const total = useMemo(() => visibleExpenses.reduce((s, e) => s + Number(e.amount), 0), [visibleExpenses]);
  const catTotals = useMemo(
    () => categoryTotalsForMonth(expenses, categories, selected).filter((t) => t.spent > 0),
    [expenses, categories, selected]
  );
  const maxSpent = Math.max(1, ...catTotals.map((t) => t.spent));

  return (
    <div className="space-y-5">
      <div className="flex items-center justify-between card p-4">
        <button
          disabled={!canGoOlder}
          onClick={() => setSelected(months[idx + 1])}
          className="font-mono text-xs text-muted hover:text-teal disabled:opacity-30 disabled:hover:text-muted"
        >
          ← older
        </button>
        <div className="text-center">
          <select
            value={selected}
            onChange={(e) => setSelected(e.target.value)}
            className="font-display font-semibold text-base bg-transparent border-none text-center"
          >
            {months.map((m) => (
              <option key={m} value={m} className="bg-panel">
                {monthLabel(m)}
              </option>
            ))}
          </select>
        </div>
        <button
          disabled={!canGoNewer}
          onClick={() => setSelected(months[idx - 1])}
          className="font-mono text-xs text-muted hover:text-teal disabled:opacity-30 disabled:hover:text-muted"
        >
          newer →
        </button>
      </div>

      <div className="flex gap-2 flex-wrap">
        <button
          className={`pill ${view === "week" && !hasInteracted ? "bg-amber/10 text-amber border border-amber" : view === "week" ? "border-teal text-teal" : ""}`}
          onClick={() => {
            setView("week");
            setHasInteracted(true);
          }}
        >
          this week
        </button>
        <button
          className={`pill ${view === "month" ? "border-teal text-teal" : ""}`}
          onClick={() => {
            setView("month");
            setHasInteracted(true);
          }}
        >
          this month
        </button>
        <button
          className={`pill ${view === "all" ? "border-teal text-teal" : ""}`}
          onClick={() => {
            setView("all");
            setHasInteracted(true);
          }}
        >
          all time
        </button>
      </div>

      <div className="grid grid-cols-2 gap-3">
        <div className="card p-4">
          <div className="font-mono text-[11px] text-faint uppercase tracking-wide mb-1">
            Total spent
          </div>
          <div className="font-display font-semibold text-lg">
            {total.toFixed(2)} {currency}
          </div>
        </div>
        <div className="card p-4">
          <div className="font-mono text-[11px] text-faint uppercase tracking-wide mb-1">
            Expenses logged
          </div>
          <div className="font-display font-semibold text-lg">{monthExpenses.length}</div>
        </div>
      </div>

      {catTotals.length > 0 && (
        <div className="card p-5 space-y-3">
          <div className="font-mono text-xs text-faint uppercase tracking-wide">
            By category
          </div>
          {catTotals.map((t) => (
            <div key={t.category?.id ?? "uncat"}>
              <div className="flex justify-between text-sm mb-1">
                <span>
                  {t.category?.emoji ?? "•"} {t.category?.name ?? "Uncategorized"}
                </span>
                <span className="font-mono text-xs text-muted">
                  {t.spent.toFixed(2)} {currency}
                </span>
              </div>
              <div className="h-1.5 rounded-full bg-panelAlt overflow-hidden">
                <div
                  className="h-full rounded-full"
                  style={{
                    width: `${(t.spent / maxSpent) * 100}%`,
                    background: t.category?.color ?? "#8A94A6",
                  }}
                />
              </div>
            </div>
          ))}
        </div>
      )}

      <ExpenseListTable
        expenses={visibleExpenses}
        categories={categories}
        currency={currency}
        onChanged={onChanged}
        exportFilename={`expenses-${view === "month" ? selected : view}.csv`}
      />
    </div>
  );
}

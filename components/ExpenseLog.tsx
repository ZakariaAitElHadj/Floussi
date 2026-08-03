"use client";

import { useMemo, useState } from "react";
import ExpenseListTable from "@/components/ExpenseListTable";
import { monthKeyOf, currentMonthKey } from "@/lib/expenseCalc";
import type { Category, Expense } from "@/lib/types";

type Filter = "today" | "week" | "month" | "all";

export default function ExpenseLog({
  expenses,
  categories,
  currency,
  onChanged,
  limit,
  fixedFilter,
}: {
  expenses: Expense[];
  categories: Category[];
  currency: string;
  onChanged: () => void;
  limit?: number;
  fixedFilter?: Filter;
}) {
  const [filter, setFilter] = useState<Filter>(fixedFilter ?? "month");

  const filtered = useMemo(() => {
    const now = new Date();
    const effectiveFilter = fixedFilter ?? filter;
    return expenses.filter((e) => {
      const d = new Date(e.expense_date + "T00:00:00");
      if (effectiveFilter === "today") {
        return e.expense_date === now.toISOString().slice(0, 10);
      }
      if (effectiveFilter === "week") {
        const start = new Date(now);
        // last 7 days
        start.setDate(now.getDate() - 6);
        start.setHours(0, 0, 0, 0);
        return d >= start && d <= now;
      }
      if (effectiveFilter === "month") {
        return monthKeyOf(e.expense_date) === currentMonthKey();
      }
      return true;
    });
  }, [expenses, filter, fixedFilter]);

  const filters: { id: Filter; label: string }[] = [
    { id: "today", label: "today" },
    { id: "week", label: "this week" },
    { id: "month", label: "this month" },
    { id: "all", label: "all time" },
  ];

  return (
    <div className="space-y-4">
      {!fixedFilter && (
        <div className="flex gap-2 flex-wrap">
          {filters.map((f) => (
            <button
              key={f.id}
              onClick={() => setFilter(f.id)}
              className={`pill ${filter === f.id ? "border-teal text-teal" : ""}`}
            >
              {f.label}
            </button>
          ))}
        </div>
      )}

      <ExpenseListTable
        expenses={typeof limit === "number" && limit > 0 ? filtered.slice(0, limit) : filtered}
        categories={categories}
        currency={currency}
        onChanged={onChanged}
        exportFilename={`expenses-${filter}.csv`}
      />
    </div>
  );
}

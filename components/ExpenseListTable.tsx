"use client";

import { useMemo, useState } from "react";
import { supabase } from "@/lib/supabaseClient";
import { exportExpensesCsv } from "@/lib/exportCsv";
import type { Category, Expense } from "@/lib/types";

type Sort = "date-desc" | "date-asc" | "amount-desc" | "amount-asc";

export default function ExpenseListTable({
  expenses,
  categories,
  currency,
  onChanged,
  exportFilename = "expenses.csv",
  showSearch = true,
  showExport = true,
}: {
  expenses: Expense[];
  categories: Category[];
  currency: string;
  onChanged: () => void;
  exportFilename?: string;
  showSearch?: boolean;
  showExport?: boolean;
}) {
  const [query, setQuery] = useState("");
  const [sort, setSort] = useState<Sort>("date-desc");

  const categoryMap = useMemo(() => {
    const map = new Map<string, Category>();
    categories.forEach((c) => map.set(c.id, c));
    return map;
  }, [categories]);

  const visible = useMemo(() => {
    let list = expenses;
    if (query.trim()) {
      const q = query.trim().toLowerCase();
      list = list.filter((e) => e.name.toLowerCase().includes(q));
    }
    return list.slice().sort((a, b) => {
      switch (sort) {
        case "date-asc":
          return a.expense_date < b.expense_date ? -1 : 1;
        case "amount-desc":
          return Number(b.amount) - Number(a.amount);
        case "amount-asc":
          return Number(a.amount) - Number(b.amount);
        default:
          return a.expense_date < b.expense_date ? 1 : -1;
      }
    });
  }, [expenses, query, sort]);

  const total = visible.reduce((s, e) => s + Number(e.amount), 0);

  const remove = async (id: string) => {
    await supabase.from("expenses").delete().eq("id", id);
    onChanged();
  };

  return (
    <div className="space-y-3">
      <div className="flex flex-wrap gap-2 items-center">
        {showSearch && (
          <input
            placeholder="Search expenses…"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            className="flex-1 min-w-[160px]"
          />
        )}
        <select value={sort} onChange={(e) => setSort(e.target.value as Sort)}>
          <option value="date-desc">newest first</option>
          <option value="date-asc">oldest first</option>
          <option value="amount-desc">highest amount</option>
          <option value="amount-asc">lowest amount</option>
        </select>
        {showExport && (
          <button
            onClick={() => exportExpensesCsv(visible, categories, exportFilename)}
            className="pill hover:border-teal hover:text-teal transition-colors"
          >
            export csv
          </button>
        )}
        <span className="pill ml-auto">
          total: {total.toFixed(2)} {currency}
        </span>
      </div>

      <div className="card divide-y divide-borderSoft">
        {visible.length === 0 && (
          <div className="p-6 text-center text-faint text-sm font-mono">
            no expenses found
          </div>
        )}
        {visible.map((e) => {
          const cat = e.category_id ? categoryMap.get(e.category_id) : null;
          return (
            <div key={e.id} className="flex items-center justify-between px-5 py-3">
              <div className="flex items-center gap-3">
                <span className="text-lg">{cat?.emoji ?? "•"}</span>
                <div>
                  <div className="text-sm">{e.name}</div>
                  <div className="text-xs text-faint font-mono">
                    {e.expense_date} · {cat?.name ?? "Uncategorized"}
                  </div>
                </div>
              </div>
              <div className="flex items-center gap-3">
                <span className="font-mono text-sm">
                  {Number(e.amount).toFixed(2)} {currency}
                </span>
                <button
                  onClick={() => remove(e.id)}
                  className="text-faint hover:text-danger text-xs font-mono"
                  aria-label={`Delete ${e.name}`}
                >
                  ✕
                </button>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}

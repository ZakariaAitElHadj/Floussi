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
  const [editingId, setEditingId] = useState<string | null>(null);
  const [editName, setEditName] = useState("");
  const [editAmount, setEditAmount] = useState("");
  const [editCategoryId, setEditCategoryId] = useState("");
  const [editDate, setEditDate] = useState("");
  const [savingEdit, setSavingEdit] = useState(false);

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

  const startEditing = (expense: Expense) => {
    setEditingId(expense.id);
    setEditName(expense.name);
    setEditAmount(String(expense.amount));
    setEditCategoryId(expense.category_id ?? "");
    setEditDate(expense.expense_date);
  };

  const cancelEditing = () => {
    setEditingId(null);
  };

  const saveEdit = async () => {
    if (!editingId || !editName.trim() || !editAmount || Number(editAmount) <= 0) {
      return;
    }
    setSavingEdit(true);
    await supabase
      .from("expenses")
      .update({
        name: editName.trim(),
        amount: Number(editAmount),
        category_id: editCategoryId || null,
        expense_date: editDate,
      })
      .eq("id", editingId);
    setSavingEdit(false);
    setEditingId(null);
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
          const isEditing = editingId === e.id;
          return (
            <div key={e.id} className="flex flex-col gap-2 px-5 py-3">
              {isEditing ? (
                <div className="space-y-2">
                  <div className="grid grid-cols-1 md:grid-cols-4 gap-3">
                    <input
                      value={editName}
                      onChange={(event) => setEditName(event.target.value)}
                      className="col-span-2"
                    />
                    <input
                      type="number"
                      step="0.01"
                      value={editAmount}
                      onChange={(event) => setEditAmount(event.target.value)}
                    />
                    <input
                      type="date"
                      value={editDate}
                      onChange={(event) => setEditDate(event.target.value)}
                    />
                  </div>
                  <div className="grid grid-cols-1 md:grid-cols-3 gap-3 items-center">
                    <select
                      value={editCategoryId}
                      onChange={(event) => setEditCategoryId(event.target.value)}
                      className="w-full"
                    >
                      <option value="">Uncategorized</option>
                      {categories.map((category) => (
                        <option key={category.id} value={category.id}>
                          {category.emoji} {category.name}
                        </option>
                      ))}
                    </select>
                    <button
                      type="button"
                      onClick={saveEdit}
                      disabled={savingEdit}
                      className="text-teal font-mono text-xs border border-teal rounded px-3 py-2"
                    >
                      {savingEdit ? "saving…" : "save"}
                    </button>
                    <button
                      type="button"
                      onClick={cancelEditing}
                      className="text-faint font-mono text-xs border border-border rounded px-3 py-2"
                    >
                      cancel
                    </button>
                  </div>
                </div>
              ) : (
                <div className="flex items-center justify-between">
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
                      onClick={() => startEditing(e)}
                      className="text-teal hover:text-ink text-xs font-mono"
                    >
                      edit
                    </button>
                    <button
                      onClick={() => remove(e.id)}
                      className="text-faint hover:text-danger text-xs font-mono"
                      aria-label={`Delete ${e.name}`}
                    >
                      ✕
                    </button>
                  </div>
                </div>
              )}
            </div>
          );
        })}
      </div>
    </div>
  );
}

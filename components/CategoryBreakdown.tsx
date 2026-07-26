"use client";

import { useMemo, useState } from "react";
import { supabase } from "@/lib/supabaseClient";
import { categoryTotalsForMonth, currentMonthKey } from "@/lib/expenseCalc";
import { PALETTE } from "@/lib/defaultCategories";
import type { Category, Expense } from "@/lib/types";

export default function CategoryBreakdown({
  userId,
  categories,
  expenses,
  currency,
  onChanged,
}: {
  userId: string;
  categories: Category[];
  expenses: Expense[];
  currency: string;
  onChanged: () => void;
}) {
  const [name, setName] = useState("");
  const [emoji, setEmoji] = useState("🏷️");
  const [budget, setBudget] = useState("");

  const totals = useMemo(
    () => categoryTotalsForMonth(expenses, categories, currentMonthKey()),
    [expenses, categories]
  );
  const spentByCategory = useMemo(() => {
    const map = new Map<string, number>();
    totals.forEach((t) => {
      if (t.category) map.set(t.category.id, t.spent);
    });
    return map;
  }, [totals]);

  const addCategory = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim()) return;
    const color = PALETTE[categories.length % PALETTE.length];
    await supabase.from("categories").insert({
      user_id: userId,
      name: name.trim(),
      emoji,
      color,
      budget: Number(budget) || 0,
    });
    setName("");
    setBudget("");
    onChanged();
  };

  const updateBudget = async (id: string, value: number) => {
    await supabase.from("categories").update({ budget: value }).eq("id", id);
    onChanged();
  };

  const removeCategory = async (id: string) => {
    if (!confirm("Delete this category? Its expenses will stay, marked as uncategorized."))
      return;
    await supabase.from("categories").delete().eq("id", id);
    onChanged();
  };

  return (
    <div className="space-y-4">
      <div className="card divide-y divide-borderSoft">
        {categories.map((c) => {
          const spent = spentByCategory.get(c.id) ?? 0;
          return (
            <CategoryRow
              key={c.id}
              category={c}
              spent={spent}
              currency={currency}
              onSaveBudget={(v) => updateBudget(c.id, v)}
              onRemove={() => removeCategory(c.id)}
            />
          );
        })}
      </div>

      <form onSubmit={addCategory} className="card p-5 space-y-3">
        <div className="font-mono text-xs text-faint uppercase tracking-wide">
          New category
        </div>
        <div className="grid grid-cols-4 gap-3">
          <input
            className="col-span-1"
            placeholder="🏷️"
            value={emoji}
            onChange={(e) => setEmoji(e.target.value)}
          />
          <input
            className="col-span-2"
            placeholder="Name"
            value={name}
            onChange={(e) => setName(e.target.value)}
          />
          <input
            className="col-span-1"
            type="number"
            placeholder="Budget"
            value={budget}
            onChange={(e) => setBudget(e.target.value)}
          />
        </div>
        <button
          type="submit"
          className="w-full bg-amber/10 border border-amber text-amber font-mono text-sm py-2.5 rounded-lg hover:bg-amber/20 transition-colors"
        >
          + add category
        </button>
      </form>
    </div>
  );
}

function CategoryRow({
  category,
  spent,
  currency,
  onSaveBudget,
  onRemove,
}: {
  category: Category;
  spent: number;
  currency: string;
  onSaveBudget: (value: number) => void;
  onRemove: () => void;
}) {
  const [editing, setEditing] = useState(false);
  const [value, setValue] = useState(String(category.budget));

  const pct = category.budget > 0 ? Math.min(100, (spent / category.budget) * 100) : 0;
  const over = category.budget > 0 && spent > category.budget;

  const commit = () => {
    setEditing(false);
    const num = Number(value) || 0;
    if (num !== category.budget) onSaveBudget(num);
  };

  return (
    <div className="px-5 py-4">
      <div className="flex items-center justify-between mb-2">
        <div className="flex items-center gap-2 text-sm">
          <span>{category.emoji}</span>
          <span>{category.name}</span>
        </div>
        <div className="flex items-center gap-3">
          <span className={`font-mono text-xs ${over ? "text-danger" : "text-muted"}`}>
            {spent.toFixed(2)} /
          </span>
          {editing ? (
            <input
              autoFocus
              type="number"
              value={value}
              onChange={(e) => setValue(e.target.value)}
              onBlur={commit}
              onKeyDown={(e) => e.key === "Enter" && commit()}
              className="w-20 !py-1 !px-2 text-xs"
            />
          ) : (
            <button
              onClick={() => {
                setValue(String(category.budget));
                setEditing(true);
              }}
              className="font-mono text-xs text-muted hover:text-teal underline decoration-dotted underline-offset-2"
              title="Click to edit budget"
            >
              {category.budget.toFixed(2)} {currency}
            </button>
          )}
          <button
            onClick={onRemove}
            className="text-faint hover:text-danger text-xs font-mono"
            aria-label={`Delete ${category.name}`}
          >
            ✕
          </button>
        </div>
      </div>
      <div className="h-1.5 rounded-full bg-panelAlt overflow-hidden">
        <div
          className="h-full rounded-full"
          style={{
            width: `${pct}%`,
            background: over ? "#E3696B" : category.color,
          }}
        />
      </div>
    </div>
  );
}

"use client";

import { type FocusEvent, useMemo, useState } from "react";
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

  const updateCategory = async (id: string, name: string, emoji: string, value: number) => {
    await supabase.from("categories").update({ name, emoji, budget: value }).eq("id", id);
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
              onSaveCategory={(name, emoji, v) => updateCategory(c.id, name, emoji, v)}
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
  onSaveCategory,
  onRemove,
}: {
  category: Category;
  spent: number;
  currency: string;
  onSaveCategory: (name: string, emoji: string, value: number) => void;
  onRemove: () => void;
}) {
  const [editing, setEditing] = useState(false);
  const [emoji, setEmoji] = useState(category.emoji);
  const [name, setName] = useState(category.name);
  const [value, setValue] = useState(String(category.budget));

  const pct = category.budget > 0 ? Math.min(100, (spent / category.budget) * 100) : 0;
  const over = category.budget > 0 && spent > category.budget;

  const commit = () => {
    setEditing(false);
    const num = Number(value) || 0;
    if (name.trim() !== category.name || num !== category.budget || emoji !== category.emoji) {
      onSaveCategory(name.trim() || category.name, emoji || category.emoji, num);
    }
  };

  const handleBlur = (event: React.FocusEvent<HTMLDivElement>) => {
    const related = event.relatedTarget as Node | null;
    if (!related || !event.currentTarget.contains(related)) {
      commit();
    }
  };

  return (
    <div className="px-5 py-4">
      <div className="flex items-center justify-between mb-2">
        <div className="flex items-center gap-2 text-sm" onBlur={handleBlur}>
          {editing ? (
            <>
              <input
                autoFocus
                value={emoji}
                onChange={(e) => setEmoji(e.target.value)}
                onKeyDown={(e) => e.key === "Enter" && commit()}
                className="w-12 !py-1 !px-2 text-xs text-center"
                aria-label="Category icon"
              />
              <input
                value={name}
                onChange={(e) => setName(e.target.value)}
                onKeyDown={(e) => e.key === "Enter" && commit()}
                className="w-32 !py-1 !px-2 text-xs"
                aria-label="Category name"
              />
            </>
          ) : (
            <>
              <span>{category.emoji}</span>
              <button
                onClick={() => {
                  setEmoji(category.emoji);
                  setName(category.name);
                  setValue(String(category.budget));
                  setEditing(true);
                }}
                className="font-mono text-sm text-muted hover:text-teal underline decoration-dotted underline-offset-2"
                title="Click to edit category"
              >
                {category.name}
              </button>
            </>
          )}
        </div>
        <div className="flex items-center gap-3">
          <span className={`font-mono text-xs ${over ? "text-danger" : "text-muted"}`}>
            {spent.toFixed(2)} /
          </span>
          {editing ? (
            <input
              type="number"
              value={value}
              onChange={(e) => setValue(e.target.value)}
              onBlur={commit}
              onKeyDown={(e) => e.key === "Enter" && commit()}
              className="w-20 !py-1 !px-2 text-xs"
            />
          ) : (
            <span className="font-mono text-xs text-muted">
              {category.budget.toFixed(2)} {currency}
            </span>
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

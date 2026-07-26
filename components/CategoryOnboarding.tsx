"use client";

import { useState } from "react";
import { supabase } from "@/lib/supabaseClient";
import { DEFAULT_CATEGORIES, PALETTE } from "@/lib/defaultCategories";

type Row = {
  name: string;
  emoji: string;
  color: string;
  budget: string;
  selected: boolean;
};

export default function CategoryOnboarding({
  userId,
  onDone,
}: {
  userId: string;
  onDone: () => void;
}) {
  const [rows, setRows] = useState<Row[]>(
    DEFAULT_CATEGORIES.map((c) => ({
      name: c.name,
      emoji: c.emoji,
      color: c.color,
      budget: "",
      selected: true,
    }))
  );
  const [customName, setCustomName] = useState("");
  const [customEmoji, setCustomEmoji] = useState("🏷️");
  const [customBudget, setCustomBudget] = useState("");
  const [saving, setSaving] = useState(false);

  const toggle = (i: number) =>
    setRows((r) => r.map((row, idx) => (idx === i ? { ...row, selected: !row.selected } : row)));

  const setBudget = (i: number, value: string) =>
    setRows((r) => r.map((row, idx) => (idx === i ? { ...row, budget: value } : row)));

  const addCustom = () => {
    if (!customName.trim()) return;
    setRows((r) => [
      ...r,
      {
        name: customName.trim(),
        emoji: customEmoji || "🏷️",
        color: PALETTE[r.length % PALETTE.length],
        budget: customBudget,
        selected: true,
      },
    ]);
    setCustomName("");
    setCustomBudget("");
    setCustomEmoji("🏷️");
  };

  const selectedCount = rows.filter((r) => r.selected).length;

  const finish = async () => {
    setSaving(true);
    const toInsert = rows
      .filter((r) => r.selected)
      .map((r) => ({
        user_id: userId,
        name: r.name,
        emoji: r.emoji,
        color: r.color,
        budget: Number(r.budget) || 0,
      }));

    if (toInsert.length > 0) {
      await supabase.from("categories").insert(toInsert);
    }
    setSaving(false);
    onDone();
  };

  return (
    <div className="min-h-screen flex items-center justify-center px-6 py-10">
      <div className="w-full max-w-lg space-y-5">
        <div className="text-center space-y-2">
          <div className="font-mono text-xs text-teal">Zakaria.Expenses Tracker</div>
          <h1 className="font-display font-semibold text-2xl">Set up your categories</h1>
          <p className="text-muted text-sm">
            Keep the ones you want, skip the rest, and set a monthly budget for
            each. You can add, remove, or edit budgets any time later.
          </p>
        </div>

        <div className="card divide-y divide-borderSoft">
          {rows.map((row, i) => (
            <div key={i} className="flex items-center gap-3 px-5 py-3">
              <input
                type="checkbox"
                checked={row.selected}
                onChange={() => toggle(i)}
                className="w-4 h-4 accent-teal"
              />
              <span className="text-lg">{row.emoji}</span>
              <span className={`flex-1 text-sm ${row.selected ? "" : "text-faint line-through"}`}>
                {row.name}
              </span>
              <input
                type="number"
                placeholder="budget"
                value={row.budget}
                disabled={!row.selected}
                onChange={(e) => setBudget(i, e.target.value)}
                className="w-24 text-sm disabled:opacity-30"
              />
            </div>
          ))}
        </div>

        <div className="card p-4 space-y-3">
          <div className="font-mono text-xs text-faint uppercase tracking-wide">
            Add your own
          </div>
          <div className="grid grid-cols-5 gap-2">
            <input
              className="col-span-1"
              placeholder="🏷️"
              value={customEmoji}
              onChange={(e) => setCustomEmoji(e.target.value)}
            />
            <input
              className="col-span-2"
              placeholder="Category name"
              value={customName}
              onChange={(e) => setCustomName(e.target.value)}
            />
            <input
              className="col-span-1"
              type="number"
              placeholder="Budget"
              value={customBudget}
              onChange={(e) => setCustomBudget(e.target.value)}
            />
            <button
              onClick={addCustom}
              className="col-span-1 bg-panelAlt border border-border rounded-lg text-sm hover:border-teal transition-colors"
            >
              add
            </button>
          </div>
        </div>

        <button
          onClick={finish}
          disabled={saving}
          className="w-full bg-teal/10 border border-teal text-teal font-mono text-sm py-3 rounded-lg hover:bg-teal/20 transition-colors disabled:opacity-50"
        >
          {saving
            ? "setting up…"
            : selectedCount > 0
            ? `continue with ${selectedCount} categor${selectedCount === 1 ? "y" : "ies"}`
            : "continue without categories"}
        </button>
      </div>
    </div>
  );
}

"use client";

import { useState } from "react";
import { supabase } from "@/lib/supabaseClient";
import type { Category } from "@/lib/types";

export default function AddExpenseForm({
  userId,
  categories,
  onAdded,
}: {
  userId: string;
  categories: Category[];
  onAdded: () => void;
}) {
  const [name, setName] = useState("");
  const [amount, setAmount] = useState("");
  const [categoryId, setCategoryId] = useState(categories[0]?.id ?? "");
  const [date, setDate] = useState(() => new Date().toISOString().slice(0, 10));
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim() || !amount || Number(amount) <= 0) {
      setError("Enter a name and a valid amount.");
      return;
    }
    setSaving(true);
    setError("");

    const { error: insertError } = await supabase.from("expenses").insert({
      user_id: userId,
      category_id: categoryId || null,
      name: name.trim(),
      amount: Number(amount),
      expense_date: date,
    });

    setSaving(false);

    if (insertError) {
      setError(insertError.message);
      return;
    }

    setName("");
    setAmount("");
    onAdded();
  };

  return (
    <form onSubmit={submit} className="card p-5 space-y-3">
      <div className="font-mono text-xs text-faint uppercase tracking-wide">
        Add expense
      </div>
      <div className="grid grid-cols-2 gap-3">
        <input
          placeholder="Expense name"
          value={name}
          onChange={(e) => setName(e.target.value)}
          className="col-span-2"
        />
        <input
          type="number"
          step="0.01"
          placeholder="Amount"
          value={amount}
          onChange={(e) => setAmount(e.target.value)}
        />
        <input
          type="date"
          value={date}
          onChange={(e) => setDate(e.target.value)}
        />
        <select
          value={categoryId}
          onChange={(e) => setCategoryId(e.target.value)}
          className="col-span-2"
        >
          {categories.length === 0 ? (
            <option value="">No categories yet — add one in Categories tab</option>
          ) : (
            categories.map((c) => (
              <option key={c.id} value={c.id}>
                {c.emoji} {c.name}
              </option>
            ))
          )}
        </select>
      </div>
      {error && <p className="text-danger text-xs font-mono">{error}</p>}
      <button
        type="submit"
        disabled={saving}
        className="w-full bg-teal/10 border border-teal text-teal font-mono text-sm py-2.5 rounded-lg hover:bg-teal/20 transition-colors disabled:opacity-50"
      >
        {saving ? "saving…" : "+ add expense"}
      </button>
    </form>
  );
}

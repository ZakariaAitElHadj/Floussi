"use client";

import { useCallback, useEffect, useState } from "react";
import { supabase } from "@/lib/supabaseClient";
import type { Category, RecurringExpense } from "@/lib/types";

export default function RecurringExpenses({
  userId,
  categories,
  onChanged,
}: {
  userId: string;
  categories: Category[];
  onChanged: () => void;
}) {
  const [items, setItems] = useState<RecurringExpense[]>([]);
  const [name, setName] = useState("");
  const [amount, setAmount] = useState("");
  const [categoryId, setCategoryId] = useState("");
  const [dayOfMonth, setDayOfMonth] = useState("1");
  const [active, setActive] = useState(true);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");
  const [tableMissing, setTableMissing] = useState(false);

  const load = useCallback(async () => {
    setLoading(true);
    const { data, error } = await supabase
      .from("recurring_expenses")
      .select("*")
      .eq("user_id", userId)
      .order("created_at", { ascending: false });

    setLoading(false);
    if (error) {
      // Detect missing table and surface a clearer message
      if (error.message && error.message.includes("Could not find the table")) {
        setError(
          "The recurring_expenses table is not available in the database. Run the migrations to enable recurring expenses."
        );
        setTableMissing(true);
        setItems([]);
        return;
      }
      setError(error.message);
      return;
    }

    setItems((data ?? []) as RecurringExpense[]);
  }, [userId]);

  useEffect(() => {
    load();
  }, [load]);

  const save = async (e: React.FormEvent) => {
    e.preventDefault();
    if (tableMissing) {
      setError("Recurring expenses are not available because the DB table is missing.");
      return;
    }
    if (!name.trim() || !amount || Number(amount) <= 0) {
      setError("Enter a name and a valid amount.");
      return;
    }

    setSaving(true);
    setError("");

    const { error } = await supabase.from("recurring_expenses").insert({
      user_id: userId,
      category_id: categoryId || null,
      name: name.trim(),
      amount: Number(amount),
      day_of_month: Number(dayOfMonth),
      active,
    });

    setSaving(false);
    if (error) {
      setError(error.message);
      return;
    }

    setName("");
    setAmount("");
    setCategoryId("");
    setDayOfMonth("1");
    setActive(true);
    await load();
    onChanged();
  };

  const updateActive = async (item: RecurringExpense, nextState: boolean) => {
    const { error } = await supabase
      .from("recurring_expenses")
      .update({ active: nextState })
      .eq("id", item.id);

    if (error) {
      setError(error.message);
      return;
    }
    await load();
    onChanged();
  };

  const remove = async (item: RecurringExpense) => {
    const { error } = await supabase
      .from("recurring_expenses")
      .delete()
      .eq("id", item.id);

    if (error) {
      setError(error.message);
      return;
    }
    await load();
    onChanged();
  };

  return (
    <div className="space-y-6">
      {tableMissing ? (
        <div className="card p-5 max-w-2xl">
          <div className="font-mono text-sm text-faint">Recurring expenses are currently unavailable.</div>
          <div className="text-xs text-muted mt-2">{error}</div>
          <div className="mt-3 text-xs">If you manage the project locally, run the database migrations to create the <code>recurring_expenses</code> table.</div>
        </div>
      ) : (
        <>
        <form onSubmit={save} className="card p-5 space-y-4 max-w-2xl">
        <div className="font-mono text-xs text-faint uppercase tracking-wide">
          Recurring expenses
        </div>
        <div className="grid grid-cols-2 gap-3">
          <input
            placeholder="Subscription name"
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
          <select
            value={dayOfMonth}
            onChange={(e) => setDayOfMonth(e.target.value)}
          >
            {Array.from({ length: 28 }, (_, index) => index + 1).map((day) => (
              <option key={day} value={day}>
                Day {day}
              </option>
            ))}
          </select>
          <select
            value={categoryId}
            onChange={(e) => setCategoryId(e.target.value)}
            className="col-span-2"
          >
            <option value="">Uncategorized</option>
            {categories.map((category) => (
              <option key={category.id} value={category.id}>
                {category.emoji} {category.name}
              </option>
            ))}
          </select>
          <label className="flex items-center gap-2 text-sm text-muted col-span-2">
            <input
              type="checkbox"
              checked={active}
              onChange={(e) => setActive(e.target.checked)}
            />
            Active recurring expense
          </label>
        </div>
        {error && <p className="text-danger text-xs font-mono">{error}</p>}
        <button
          type="submit"
          disabled={saving}
          className="w-full bg-teal/10 border border-teal text-teal font-mono text-sm py-2.5 rounded-lg hover:bg-teal/20 transition-colors disabled:opacity-50"
        >
          {saving ? "saving…" : "+ add recurring expense"}
        </button>
      </form>

      <div className="card p-5 space-y-4 max-w-2xl">
        <div className="font-mono text-xs text-faint uppercase tracking-wide">
          Active recurring rules
        </div>
        {loading ? (
          <p className="text-muted font-mono text-sm">Loading…</p>
        ) : items.length === 0 ? (
          <p className="text-muted font-mono text-sm">
            No recurring items yet. Add one above to schedule automatic expenses.
          </p>
        ) : (
          <div className="space-y-3">
            {items.map((item) => (
              <div key={item.id} className="border border-borderSoft rounded-xl p-4 bg-panelAlt">
                <div className="flex flex-wrap gap-2 items-center justify-between">
                  <div>
                    <div className="font-semibold text-ink">{item.name}</div>
                    <div className="text-xs text-muted">
                      {item.amount.toFixed(2)} {" "}
                      {categories.find((c) => c.id === item.category_id)?.emoji ?? "🏷️"}
                      {" "}
                      {categories.find((c) => c.id === item.category_id)?.name ?? "Uncategorized"}
                    </div>
                  </div>
                  <div className="flex items-center gap-2">
                    <button
                      type="button"
                      onClick={() => updateActive(item, !item.active)}
                      className={`font-mono text-xs px-2 py-1 rounded ${item.active ? "bg-blue text-white" : "bg-faint text-muted"}`}
                    >
                      {item.active ? "active" : "paused"}
                    </button>
                    <button
                      type="button"
                      onClick={() => remove(item)}
                      className="font-mono text-xs px-2 py-1 rounded bg-danger text-white"
                    >
                      remove
                    </button>
                  </div>
                </div>
                <div className="text-xs text-muted">
                  Pays on day {item.day_of_month} of each month
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
        </>
      )}
    </div>
  )
}



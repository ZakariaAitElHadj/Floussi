"use client";

import { useState } from "react";
import { supabase } from "@/lib/supabaseClient";
import type { UserSettings, Category, Expense } from "@/lib/types";
import CategoryBreakdown from "@/components/CategoryBreakdown";

export default function SettingsPanel({
  userId,
  settings,
  onChanged,
  categories,
  expenses,
}: {
  userId: string;
  settings: UserSettings;
  onChanged: () => void;
  categories?: Category[];
  expenses?: Expense[];
}) {
  const [savingsGoal, setSavingsGoal] = useState(String(settings.savings_goal));
  const [currency, setCurrency] = useState(settings.currency);
  const [saved, setSaved] = useState(false);
  const [salary, setSalary] = useState(String(settings.salary));

  const save = async (e: React.FormEvent) => {
    e.preventDefault();
    await supabase
      .from("user_settings")
      .update({
        salary: Number(salary) || 0,
        savings_goal: Number(savingsGoal) || 0,
        currency,
      })
      .eq("user_id", userId);
    setSaved(true);
    onChanged();
    setTimeout(() => setSaved(false), 1500);
  };

  return (
    <div className="space-y-6">
      
      {/* Category management lives inside settings for mobile friendliness */}
      <CategoryBreakdown
        userId={userId}
        categories={categories ?? []}
        expenses={expenses ?? []}
        currency={settings.currency}
        onChanged={onChanged}
      />

      <form onSubmit={save} className="card p-5 space-y-4 max-w-sm">
      <div className="font-mono text-xs text-faint uppercase tracking-wide">
        Settings
      </div>
      <div>
        <label className="text-xs text-muted block mb-1">Monthly salary</label>
        <input
          type="number"
          value={salary}
          onChange={(e) => setSalary(e.target.value)}
          className="w-full"
        />
      </div>
      <div>
        <label className="text-xs text-muted block mb-1">Savings goal</label>
        <input
          type="number"
          value={savingsGoal}
          onChange={(e) => setSavingsGoal(e.target.value)}
          className="w-full"
        />
      </div>
      <div>
        <label className="text-xs text-muted block mb-1">Currency</label>
        <input
          value={currency}
          onChange={(e) => setCurrency(e.target.value)}
          className="w-full"
        />
      </div>
      <button
        type="submit"
        className="w-full bg-teal/10 border border-teal text-teal font-mono text-sm py-2.5 rounded-lg hover:bg-teal/20 transition-colors"
      >
        {saved ? "saved ✓" : "save settings"}
      </button>
        <button
          type="button"
          onClick={() => supabase.auth.signOut()}
          className="w-full mt-2 bg-danger/10 border border-danger text-danger font-mono text-sm py-2.5 rounded-lg hover:bg-danger/20 transition-colors"
        >
          sign out
        </button>
      </form>

      
    </div>
  );
}

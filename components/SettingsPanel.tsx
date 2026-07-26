"use client";

import { useState } from "react";
import { supabase } from "@/lib/supabaseClient";
import type { UserSettings } from "@/lib/types";

export default function SettingsPanel({
  userId,
  settings,
  onChanged,
}: {
  userId: string;
  settings: UserSettings;
  onChanged: () => void;
}) {
  const [salary, setSalary] = useState(String(settings.salary));
  const [savingsGoal, setSavingsGoal] = useState(String(settings.savings_goal));
  const [currency, setCurrency] = useState(settings.currency);
  const [saved, setSaved] = useState(false);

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
    </form>
  );
}

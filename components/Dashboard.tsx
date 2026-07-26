"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import type { Session } from "@supabase/supabase-js";
import { supabase } from "@/lib/supabaseClient";
import type { Category, Expense, UserSettings } from "@/lib/types";
import Navbar from "@/components/Navbar";
import { totalForMonth, currentMonthKey } from "@/lib/expenseCalc";
import AddExpenseForm from "@/components/AddExpenseForm";
import ExpenseLog from "@/components/ExpenseLog";
import History from "@/components/History";
import CompareMonths from "@/components/CompareMonths";
import CategoryBreakdown from "@/components/CategoryBreakdown";
import SettingsPanel from "@/components/SettingsPanel";
import CategoryOnboarding from "@/components/CategoryOnboarding";

type Tab = "home" | "log" | "history" | "compare" | "categories" | "settings";

export default function Dashboard({ session }: { session: Session }) {
  const userId = session.user.id;
  const [tab, setTab] = useState<Tab>("home");
  const [categories, setCategories] = useState<Category[]>([]);
  const [expenses, setExpenses] = useState<Expense[]>([]);
  const [settings, setSettings] = useState<UserSettings | null>(null);
  const [loading, setLoading] = useState(true);
  const [onboardingSkipped, setOnboardingSkipped] = useState(false);

  const loadAll = useCallback(async () => {
    let { data: settingsRow } = await supabase
      .from("user_settings")
      .select("*")
      .eq("user_id", userId)
      .maybeSingle();

    if (!settingsRow) {
      const { data: created } = await supabase
        .from("user_settings")
        .insert({ user_id: userId, salary: 0, savings_goal: 0, currency: "MAD" })
        .select()
        .single();
      settingsRow = created;
    }

    const { data: cats } = await supabase
      .from("categories")
      .select("*")
      .eq("user_id", userId)
      .order("created_at", { ascending: true });

    const { data: exp } = await supabase
      .from("expenses")
      .select("*")
      .eq("user_id", userId)
      .order("expense_date", { ascending: false });

    setSettings(settingsRow as UserSettings);
    setCategories((cats ?? []) as Category[]);
    setExpenses((exp ?? []) as Expense[]);
    setLoading(false);
  }, [userId]);

  useEffect(() => {
    loadAll();
  }, [loadAll]);

  const monthTotal = useMemo(
    () => totalForMonth(expenses, currentMonthKey()),
    [expenses]
  );

  if (loading || !settings) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <span className="font-mono text-sm text-muted">loading your data…</span>
      </div>
    );
  }

  if (categories.length === 0 && !onboardingSkipped) {
    return (
      <CategoryOnboarding
        userId={userId}
        onDone={() => {
          setOnboardingSkipped(true);
          loadAll();
        }}
      />
    );
  }

  const remaining = settings.salary - monthTotal;
  const usedPct = settings.salary > 0 ? Math.min(100, (monthTotal / settings.salary) * 100) : 0;

  return (
    <div className="min-h-screen">
      <Navbar active={tab} onChange={setTab} email={session.user.email} />

      <main className="max-w-3xl mx-auto px-6 py-8 space-y-6">
        {tab === "home" && (
          <>
            <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
              <KpiCard label="Salary" value={`${settings.salary.toFixed(0)} ${settings.currency}`} />
              <KpiCard label="Spent this month" value={`${monthTotal.toFixed(0)} ${settings.currency}`} accent="amber" />
              <KpiCard label="Remaining" value={`${remaining.toFixed(0)} ${settings.currency}`} accent={remaining < 0 ? "danger" : "teal"} />
              <KpiCard label="Used" value={`${usedPct.toFixed(0)}%`} />
            </div>
            <AddExpenseForm userId={userId} categories={categories} onAdded={loadAll} />
            <ExpenseLog
              expenses={expenses.slice(0, 8)}
              categories={categories}
              currency={settings.currency}
              onChanged={loadAll}
            />
          </>
        )}

        {tab === "log" && (
          <ExpenseLog
            expenses={expenses}
            categories={categories}
            currency={settings.currency}
            onChanged={loadAll}
          />
        )}

        {tab === "history" && (
          <History
            expenses={expenses}
            categories={categories}
            currency={settings.currency}
            onChanged={loadAll}
          />
        )}

        {tab === "compare" && (
          <CompareMonths
            expenses={expenses}
            categories={categories}
            currency={settings.currency}
          />
        )}

        {tab === "categories" && (
          <CategoryBreakdown
            userId={userId}
            categories={categories}
            expenses={expenses}
            currency={settings.currency}
            onChanged={loadAll}
          />
        )}

        {tab === "settings" && (
          <SettingsPanel userId={userId} settings={settings} onChanged={loadAll} />
        )}
      </main>
    </div>
  );
}

function KpiCard({
  label,
  value,
  accent,
}: {
  label: string;
  value: string;
  accent?: "amber" | "teal" | "danger";
}) {
  const color =
    accent === "amber"
      ? "text-amber"
      : accent === "teal"
      ? "text-teal"
      : accent === "danger"
      ? "text-danger"
      : "text-ink";
  return (
    <div className="card p-4">
      <div className="font-mono text-[11px] text-faint uppercase tracking-wide mb-1">
        {label}
      </div>
      <div className={`font-display font-semibold text-lg ${color}`}>{value}</div>
    </div>
  );
}

"use client";

import { useMemo, useState } from "react";
import {
  categoryTotalsForMonth,
  currentMonthKey,
  listAvailableMonths,
  monthLabel,
  shiftMonthKey,
  totalForMonth,
} from "@/lib/expenseCalc";
import type { Category, Expense } from "@/lib/types";

function deltaBadge(a: number, b: number) {
  if (a === 0 && b === 0) return null;
  const diff = b - a;
  if (Math.abs(diff) < 0.005) return { text: "no change", color: "text-faint" };
  const pct = a > 0 ? (diff / a) * 100 : 100;
  const up = diff > 0;
  return {
    text: `${up ? "▲" : "▼"} ${Math.abs(pct).toFixed(0)}%`,
    color: up ? "text-danger" : "text-teal",
  };
}

export default function CompareMonths({
  expenses,
  categories,
  currency,
}: {
  expenses: Expense[];
  categories: Category[];
  currency: string;
}) {
  const months = useMemo(() => listAvailableMonths(expenses), [expenses]);
  const [monthA, setMonthA] = useState(
    months[1] ?? shiftMonthKey(currentMonthKey(), -1)
  );
  const [monthB, setMonthB] = useState(currentMonthKey());

  const totalA = totalForMonth(expenses, monthA);
  const totalB = totalForMonth(expenses, monthB);
  const totalsDelta = deltaBadge(totalA, totalB);

  const catA = useMemo(
    () => categoryTotalsForMonth(expenses, categories, monthA),
    [expenses, categories, monthA]
  );
  const catB = useMemo(
    () => categoryTotalsForMonth(expenses, categories, monthB),
    [expenses, categories, monthB]
  );

  const rows = useMemo(() => {
    const byKey = new Map<
      string,
      { label: string; emoji: string; a: number; b: number }
    >();
    catA.forEach((t) => {
      const key = t.category?.id ?? "uncat";
      byKey.set(key, {
        label: t.category?.name ?? "Uncategorized",
        emoji: t.category?.emoji ?? "•",
        a: t.spent,
        b: 0,
      });
    });
    catB.forEach((t) => {
      const key = t.category?.id ?? "uncat";
      const existing = byKey.get(key);
      if (existing) existing.b = t.spent;
      else
        byKey.set(key, {
          label: t.category?.name ?? "Uncategorized",
          emoji: t.category?.emoji ?? "•",
          a: 0,
          b: t.spent,
        });
    });
    return Array.from(byKey.values())
      .filter((r) => r.a > 0 || r.b > 0)
      .sort((x, y) => y.a + y.b - (x.a + x.b));
  }, [catA, catB]);

  return (
    <div className="space-y-5">
      <div className="grid grid-cols-2 gap-3">
        <div className="card p-4">
          <div className="font-mono text-[11px] text-faint uppercase tracking-wide mb-2">
            Month A
          </div>
          <select
            value={monthA}
            onChange={(e) => setMonthA(e.target.value)}
            className="w-full"
          >
            {months.map((m) => (
              <option key={m} value={m}>
                {monthLabel(m)}
              </option>
            ))}
          </select>
        </div>
        <div className="card p-4">
          <div className="font-mono text-[11px] text-faint uppercase tracking-wide mb-2">
            Month B
          </div>
          <select
            value={monthB}
            onChange={(e) => setMonthB(e.target.value)}
            className="w-full"
          >
            {months.map((m) => (
              <option key={m} value={m}>
                {monthLabel(m)}
              </option>
            ))}
          </select>
        </div>
      </div>

      <div className="card p-5">
        <div className="font-mono text-xs text-faint uppercase tracking-wide mb-3">
          Total spent
        </div>
        <div className="flex items-center justify-between">
          <div>
            <div className="text-xs text-muted mb-1">{monthLabel(monthA)}</div>
            <div className="font-display font-semibold text-xl">
              {totalA.toFixed(2)} {currency}
            </div>
          </div>
          {totalsDelta && (
            <span className={`font-mono text-sm ${totalsDelta.color}`}>
              {totalsDelta.text}
            </span>
          )}
          <div className="text-right">
            <div className="text-xs text-muted mb-1">{monthLabel(monthB)}</div>
            <div className="font-display font-semibold text-xl">
              {totalB.toFixed(2)} {currency}
            </div>
          </div>
        </div>
      </div>

      <div className="card divide-y divide-borderSoft">
        <div className="grid grid-cols-4 px-5 py-3 font-mono text-[11px] text-faint uppercase tracking-wide">
          <span className="col-span-2">Category</span>
          <span className="text-right">{monthLabel(monthA)}</span>
          <span className="text-right">{monthLabel(monthB)}</span>
        </div>
        {rows.length === 0 && (
          <div className="p-6 text-center text-faint text-sm font-mono">
            no expenses in either month
          </div>
        )}
        {rows.map((r) => {
          const badge = deltaBadge(r.a, r.b);
          return (
            <div key={r.label} className="grid grid-cols-4 px-5 py-3 items-center text-sm">
              <span className="col-span-2 flex items-center gap-2">
                <span>{r.emoji}</span>
                <span>{r.label}</span>
              </span>
              <span className="text-right font-mono text-xs text-muted">
                {r.a.toFixed(2)}
              </span>
              <span className="text-right font-mono text-xs">
                {r.b.toFixed(2)}
                {badge && (
                  <span className={`block ${badge.color}`}>{badge.text}</span>
                )}
              </span>
            </div>
          );
        })}
      </div>
    </div>
  );
}

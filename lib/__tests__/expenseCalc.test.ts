import { describe, it, expect } from "vitest";
import { monthKeyOf, listAvailableMonths, categoryTotalsForMonth } from "../expenseCalc";

describe("expenseCalc helpers", () => {
  it("extracts the month key from an ISO date string", () => {
    expect(monthKeyOf("2026-07-19")).toBe("2026-07");
  });

  it("lists available months and includes the current month", () => {
    const expenses = [
      { expense_date: "2026-03-15" } as any,
      { expense_date: "2026-05-01" } as any,
    ];

    const months = listAvailableMonths(expenses);
    expect(months).toContain("2026-03");
    expect(months).toContain("2026-05");
    expect(months).toContain(new Date().toISOString().slice(0, 7));
  });

  it("computes category totals for a month", () => {
    const categories = [
      { id: "c1", name: "Food", emoji: "🍔", color: "#000", budget: 100, user_id: "u1", created_at: "2026-01-01T00:00:00Z" },
    ] as any;
    const expenses = [
      { category_id: "c1", amount: 25, expense_date: "2026-07-05" } as any,
      { category_id: null, amount: 10, expense_date: "2026-07-10" } as any,
      { category_id: "c1", amount: 15, expense_date: "2026-07-20" } as any,
    ];

    const totals = categoryTotalsForMonth(expenses, categories, "2026-07");
    expect(totals[0].spent).toBe(40);
    expect(totals[1].spent).toBe(10);
    expect(totals[1].category).toBeNull();
  });
});

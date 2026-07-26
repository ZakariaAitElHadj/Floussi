import type { Category, Expense } from "@/lib/types";

export function exportExpensesCsv(
  expenses: Expense[],
  categories: Category[],
  filename: string
) {
  const catMap = new Map(categories.map((c) => [c.id, c.name]));
  const header = ["Date", "Category", "Name", "Amount"];
  const rows = expenses
    .slice()
    .sort((a, b) => (a.expense_date < b.expense_date ? 1 : -1))
    .map((e) => [
      e.expense_date,
      e.category_id ? catMap.get(e.category_id) ?? "Unknown" : "Uncategorized",
      `"${e.name.replace(/"/g, '""')}"`,
      Number(e.amount).toFixed(2),
    ]);

  const csv = [header, ...rows].map((r) => r.join(",")).join("\n");
  const blob = new Blob([csv], { type: "text/csv;charset=utf-8;" });
  const url = URL.createObjectURL(blob);
  const link = document.createElement("a");
  link.href = url;
  link.download = filename;
  link.click();
  URL.revokeObjectURL(url);
}

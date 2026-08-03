import React from "react";
import { render, screen, fireEvent, waitFor } from "@testing-library/react";
import ExpenseListTable from "../ExpenseListTable";
import { vi } from "vitest";

vi.mock("@/lib/supabaseClient", () => {
  const mockFrom = vi.fn(() => ({
    update: () => ({ eq: vi.fn().mockResolvedValue({}) }),
    delete: () => ({ eq: vi.fn().mockResolvedValue({}) }),
  }));

  return {
    supabase: {
      from: mockFrom,
    },
  };
});

describe("ExpenseListTable editing", () => {
  it("allows editing an expense and saves changes", async () => {
    const onChanged = vi.fn();
    render(
      <ExpenseListTable
        expenses={[
          { id: "e1", user_id: "u1", category_id: null, name: "Coffee", amount: 3.5, expense_date: "2026-07-10", created_at: "2026-07-10T00:00:00Z" },
        ]}
        categories={[]}
        currency="MAD"
        onChanged={onChanged}
      />
    );

    fireEvent.click(screen.getByText("edit"));

    fireEvent.change(screen.getByDisplayValue("Coffee"), { target: { value: "Coffee shop" } });
    await waitFor(() => expect(screen.getByDisplayValue("Coffee shop")).toBeInTheDocument());

    fireEvent.change(screen.getByDisplayValue("3.5"), { target: { value: "4.50" } });
    await waitFor(() => expect(screen.getByDisplayValue("4.50")).toBeInTheDocument());

    fireEvent.click(screen.getByText("save"));

    await waitFor(() => {
      expect(onChanged).toHaveBeenCalled();
    });
  });
});

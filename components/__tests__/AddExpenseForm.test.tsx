import React from "react";
import { render, screen, fireEvent } from "@testing-library/react";
import AddExpenseForm from "../AddExpenseForm";
import { vi } from "vitest";

const mockInsert = vi.fn().mockResolvedValue({ error: null });

vi.mock("@/lib/supabaseClient", () => ({
  supabase: {
    from: () => ({ insert: mockInsert }),
  },
}));

describe("AddExpenseForm", () => {
  it("shows a validation error when amount is invalid", async () => {
    render(<AddExpenseForm userId="u1" categories={[]} onAdded={vi.fn()} />);

    fireEvent.change(screen.getByPlaceholderText("Expense name"), {
      target: { value: "Dinner" },
    });
    fireEvent.change(screen.getByPlaceholderText("Amount"), {
      target: { value: "0" },
    });
    fireEvent.click(screen.getByRole("button", { name: /add expense/i }));

    expect(await screen.findByText("Enter a name and a valid amount.")).toBeInTheDocument();
    expect(mockInsert).not.toHaveBeenCalled();
  });
});

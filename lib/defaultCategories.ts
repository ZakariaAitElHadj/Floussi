export type DefaultCategory = {
  name: string;
  emoji: string;
  color: string;
  suggestedBudget: number;
};

export const DEFAULT_CATEGORIES: DefaultCategory[] = [
  { name: "Eating Out", emoji: "🍔", color: "#4FD1C5", suggestedBudget: 0 },
  { name: "Transport", emoji: "🚗", color: "#5B8DEF", suggestedBudget: 0 },
  { name: "Rent", emoji: "🏠", color: "#E3A542", suggestedBudget: 0 },
  { name: "Groceries", emoji: "🛒", color: "#7FD858", suggestedBudget: 0 },
  { name: "Fun", emoji: "🎮", color: "#9B8CFF", suggestedBudget: 0 },
  { name: "Health", emoji: "💊", color: "#E3696B", suggestedBudget: 0 },
  { name: "Subscriptions", emoji: "📱", color: "#5B8DEF", suggestedBudget: 0 },
  { name: "Other", emoji: "🧾", color: "#8A94A6", suggestedBudget: 0 },
];

export const PALETTE = ["#4FD1C5", "#E3A542", "#5B8DEF", "#E3696B", "#9B8CFF", "#7FD858"];

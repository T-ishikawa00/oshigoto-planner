import type { EntityId, Event, Expense, ExpenseCategory } from "@/types/domain";

const isInMonth = (date: string, monthKey: string): boolean => date.startsWith(monthKey);

const toSignedExpense = (expense: Expense): number =>
  expense.entryType === "refund" ? -expense.amount : expense.amount;

export const selectMonthlyExpenseTotal = (expenses: Expense[], monthKey: string): number =>
  expenses
    .filter((expense) => isInMonth(expense.spentOn, monthKey))
    .reduce((sum, expense) => sum + toSignedExpense(expense), 0);

export const selectMonthlyCategoryBreakdown = (
  expenses: Expense[],
  monthKey: string
): Array<{ category: ExpenseCategory; total: number }> => {
  const totals: Record<ExpenseCategory, number> = {
    ticket: 0,
    transport: 0,
    lodging: 0,
    goods: 0,
    food: 0,
    other: 0
  };

  for (const expense of expenses) {
    if (!isInMonth(expense.spentOn, monthKey)) {
      continue;
    }
    totals[expense.category] += toSignedExpense(expense);
  }

  return Object.entries(totals)
    .map(([category, total]) => ({ category: category as ExpenseCategory, total }))
    .filter((item) => item.total !== 0)
    .sort((a, b) => b.total - a.total);
};

export const selectMonthlyEventTotals = (
  events: Event[],
  expenses: Expense[],
  monthKey: string
): Array<{ eventId: EntityId; title: string; total: number }> => {
  const eventMap = new Map(events.map((event) => [event.id, event]));
  const totals = new Map<EntityId, number>();

  for (const expense of expenses) {
    if (!expense.eventId || !isInMonth(expense.spentOn, monthKey)) {
      continue;
    }
    const current = totals.get(expense.eventId) ?? 0;
    totals.set(expense.eventId, current + toSignedExpense(expense));
  }

  return Array.from(totals.entries())
    .map(([eventId, total]) => ({
      eventId,
      title: eventMap.get(eventId)?.title ?? "不明なイベント",
      total
    }))
    .sort((a, b) => b.total - a.total);
};

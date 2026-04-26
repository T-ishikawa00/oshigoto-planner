import { selectUpcomingEvents } from "@/lib/selectors/event-selectors";
import type { Event, Expense, GoodsItem, TicketProgress } from "@/types/domain";

const isInMonth = (date: string, monthKey: string): boolean => date.startsWith(monthKey);

const toSignedExpense = (amount: number, entryType: Expense["entryType"]): number =>
  entryType === "refund" ? -amount : amount;

export const selectThisMonthExpenseTotal = (expenses: Expense[], monthKey: string): number =>
  expenses
    .filter((expense) => isInMonth(expense.spentOn, monthKey))
    .reduce((sum, expense) => sum + toSignedExpense(expense.amount, expense.entryType), 0);

export const selectHomeUpcomingEvents = (events: Event[], limit = 3): Event[] =>
  selectUpcomingEvents(events, limit);

export const selectActiveTicketCount = (ticketProgresses: TicketProgress[]): number =>
  ticketProgresses.filter((item) =>
    ["to_apply", "applied", "won_unpaid", "paid", "issued"].includes(item.status)
  ).length;

export const selectPlannedGoodsCount = (goodsItems: GoodsItem[]): number =>
  goodsItems.filter((item) => item.status === "planned").length;

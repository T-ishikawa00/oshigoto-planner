import type {
  EntityId,
  Event,
  Expense,
  ExpenseCategory,
  GoodsItem,
  TicketProgress
} from "@/types/domain";
import type { EventListFilter } from "@/types/ui";

const getTodayKey = (): string => {
  const now = new Date();
  const y = now.getFullYear();
  const m = String(now.getMonth() + 1).padStart(2, "0");
  const d = String(now.getDate()).padStart(2, "0");
  return `${y}-${m}-${d}`;
};

const toSignedExpense = (expense: Expense): number =>
  expense.entryType === "refund" ? -expense.amount : expense.amount;

const toGoodsCost = (goods: GoodsItem): number => {
  if (goods.status === "cancelled") {
    return 0;
  }
  if (goods.status === "planned") {
    return goods.plannedPrice ?? 0;
  }
  return goods.actualPrice ?? goods.plannedPrice ?? 0;
};

const GOODS_STATUS_ORDER: Record<GoodsItem["status"], number> = {
  purchased: 0,
  planned: 1,
  cancelled: 2
};

export const selectEventById = (events: Event[], eventId: EntityId): Event | undefined =>
  events.find((event) => event.id === eventId);

export const selectVisibleEvents = (
  events: Event[],
  filter: EventListFilter,
  today = getTodayKey()
): Event[] => {
  const visible = events.filter((event) => !event.isArchived);
  const filtered =
    filter === "upcoming"
      ? visible.filter((event) => event.eventDate >= today)
      : visible.filter((event) => event.eventDate < today);

  return [...filtered].sort((a, b) =>
    filter === "upcoming"
      ? a.eventDate.localeCompare(b.eventDate)
      : b.eventDate.localeCompare(a.eventDate)
  );
};

export const selectUpcomingEvents = (
  events: Event[],
  limit?: number,
  today = getTodayKey()
): Event[] => {
  const upcoming = events
    .filter((event) => !event.isArchived && event.eventDate >= today)
    .sort((a, b) => a.eventDate.localeCompare(b.eventDate));
  if (typeof limit === "number") {
    return upcoming.slice(0, limit);
  }
  return upcoming;
};

export const selectDefaultEventForOshi = (
  events: Event[],
  oshiId: EntityId | null,
  today = getTodayKey()
): Event | undefined => {
  if (!oshiId) {
    return undefined;
  }

  const scoped = events.filter((event) => !event.isArchived && event.oshiId === oshiId);
  const future = [...scoped]
    .filter((event) => event.eventDate >= today)
    .sort((a, b) => a.eventDate.localeCompare(b.eventDate));
  if (future.length > 0) {
    return future[0];
  }

  const past = [...scoped]
    .filter((event) => event.eventDate < today)
    .sort((a, b) => b.eventDate.localeCompare(a.eventDate));
  return past[0];
};

export const selectTicketProgressByEventId = (
  ticketProgresses: TicketProgress[],
  eventId: EntityId
): TicketProgress | undefined => ticketProgresses.find((item) => item.eventId === eventId);

export const selectExpensesByEventId = (expenses: Expense[], eventId: EntityId): Expense[] =>
  expenses
    .filter((expense) => expense.eventId === eventId)
    .sort((a, b) => {
      const dateDiff = b.spentOn.localeCompare(a.spentOn);
      if (dateDiff !== 0) {
        return dateDiff;
      }
      return b.updatedAt.localeCompare(a.updatedAt);
    });

export const selectGoodsByEventId = (goodsItems: GoodsItem[], eventId: EntityId): GoodsItem[] =>
  goodsItems
    .filter((item) => item.eventId === eventId)
    .sort((a, b) => {
      const statusDiff = GOODS_STATUS_ORDER[a.status] - GOODS_STATUS_ORDER[b.status];
      if (statusDiff !== 0) {
        return statusDiff;
      }
      const timeDiff = b.updatedAt.localeCompare(a.updatedAt);
      if (timeDiff !== 0) {
        return timeDiff;
      }
      return a.name.localeCompare(b.name, "ja");
    });

export const selectEventTotalCost = (
  eventId: EntityId,
  expenses: Expense[],
  goodsItems: GoodsItem[]
): number => {
  const expenseTotal = expenses
    .filter((expense) => expense.eventId === eventId)
    .reduce((sum, expense) => sum + toSignedExpense(expense), 0);

  const goodsTotal = goodsItems
    .filter((item) => item.eventId === eventId)
    .reduce((sum, item) => sum + toGoodsCost(item), 0);

  return expenseTotal + goodsTotal;
};

export const selectEventExpenseSummary = (
  eventId: EntityId,
  expenses: Expense[]
): {
  total: number;
  byCategory: Record<ExpenseCategory, number>;
} => {
  const byCategory: Record<ExpenseCategory, number> = {
    ticket: 0,
    transport: 0,
    lodging: 0,
    goods: 0,
    food: 0,
    other: 0
  };

  const eventExpenses = expenses.filter((expense) => expense.eventId === eventId);
  for (const expense of eventExpenses) {
    byCategory[expense.category] += toSignedExpense(expense);
  }

  const total = Object.values(byCategory).reduce((sum, value) => sum + value, 0);
  return { total, byCategory };
};

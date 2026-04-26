import { useMemo } from "react";

import { useCurrentOshi } from "@/hooks/use-current-oshi";
import { getCurrentMonthKey } from "@/lib/formatters/date";
import {
  selectActiveTicketCount,
  selectHomeUpcomingEvents,
  selectPlannedGoodsCount,
  selectThisMonthExpenseTotal
} from "@/lib/selectors/home-selectors";
import { useEventStore } from "@/store/event-store";
import { useExpenseStore } from "@/store/expense-store";
import { useGoodsStore } from "@/store/goods-store";
import { useTicketProgressStore } from "@/store/ticket-progress-store";

export const useHomeSummary = () => {
  const { currentOshiId } = useCurrentOshi();
  const events = useEventStore((state) => state.events);
  const expenses = useExpenseStore((state) => state.expenses);
  const goodsItems = useGoodsStore((state) => state.goodsItems);
  const ticketProgresses = useTicketProgressStore((state) => state.ticketProgresses);

  return useMemo(() => {
    const monthKey = getCurrentMonthKey();
    const scopedEvents = currentOshiId
      ? events.filter((event) => event.oshiId === currentOshiId)
      : [];
    const scopedExpenses = currentOshiId
      ? expenses.filter((expense) => expense.oshiId === currentOshiId)
      : [];
    const scopedGoodsItems = currentOshiId
      ? goodsItems.filter((item) => item.oshiId === currentOshiId)
      : [];
    const scopedEventIdSet = new Set(scopedEvents.map((event) => event.id));
    const scopedTicketProgresses = ticketProgresses.filter((item) =>
      scopedEventIdSet.has(item.eventId)
    );

    return {
      currentOshiId,
      monthKey,
      monthlyExpenseTotal: selectThisMonthExpenseTotal(scopedExpenses, monthKey),
      upcomingEvents: selectHomeUpcomingEvents(scopedEvents, 3),
      activeTicketCount: selectActiveTicketCount(scopedTicketProgresses),
      plannedGoodsCount: selectPlannedGoodsCount(scopedGoodsItems)
    };
  }, [currentOshiId, events, expenses, goodsItems, ticketProgresses]);
};

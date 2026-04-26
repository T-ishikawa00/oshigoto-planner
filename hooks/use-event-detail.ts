import { useMemo } from "react";

import {
  selectEventById,
  selectEventExpenseSummary,
  selectEventTotalCost,
  selectExpensesByEventId,
  selectGoodsByEventId,
  selectTicketProgressByEventId
} from "@/lib/selectors/event-selectors";
import { useEventStore } from "@/store/event-store";
import { useExpenseStore } from "@/store/expense-store";
import { useGoodsStore } from "@/store/goods-store";
import { useOshiStore } from "@/store/oshi-store";
import { useTicketProgressStore } from "@/store/ticket-progress-store";
import type { EntityId, EventStage, TicketStatus } from "@/types/domain";

export const useEventDetail = (eventId: EntityId) => {
  const events = useEventStore((state) => state.events);
  const updateEvent = useEventStore((state) => state.updateEvent);
  const deleteEvent = useEventStore((state) => state.deleteEvent);
  const expenses = useExpenseStore((state) => state.expenses);
  const deleteExpense = useExpenseStore((state) => state.deleteExpense);
  const deleteExpensesByEventId = useExpenseStore((state) => state.deleteExpensesByEventId);
  const goodsItems = useGoodsStore((state) => state.goodsItems);
  const deleteGoodsItem = useGoodsStore((state) => state.deleteGoodsItem);
  const deleteGoodsItemsByEventId = useGoodsStore((state) => state.deleteGoodsItemsByEventId);
  const ticketProgresses = useTicketProgressStore((state) => state.ticketProgresses);
  const upsertTicketProgress = useTicketProgressStore((state) => state.upsertTicketProgress);
  const deleteTicketProgressByEventId = useTicketProgressStore(
    (state) => state.deleteTicketProgressByEventId
  );
  const oshis = useOshiStore((state) => state.oshis);

  return useMemo(() => {
    const event = selectEventById(events, eventId);
    const ticketProgress = selectTicketProgressByEventId(ticketProgresses, eventId);
    const eventExpenses = selectExpensesByEventId(expenses, eventId);
    const eventGoods = selectGoodsByEventId(goodsItems, eventId);
    const expenseSummary = selectEventExpenseSummary(eventId, expenses);
    const totalCost = selectEventTotalCost(eventId, expenses, goodsItems);
    const oshi = event ? oshis.find((item) => item.id === event.oshiId) : undefined;

    return {
      event,
      oshi,
      ticketProgress,
      eventExpenses,
      eventGoods,
      expenseSummary,
      totalCost,
      updateStage: (stage: EventStage) => {
        if (!event) {
          return;
        }
        updateEvent(event.id, { stage });
      },
      updateTicketStatus: (status: TicketStatus) => {
        if (!event) {
          return;
        }
        upsertTicketProgress(event.id, status, ticketProgress?.note);
      },
      updateTicketNote: (note: string) => {
        if (!event) {
          return;
        }
        upsertTicketProgress(event.id, ticketProgress?.status ?? "none", note);
      },
      updateMemo: (memo: string) => {
        if (!event) {
          return;
        }
        updateEvent(event.id, { memo });
      },
      removeExpense: (expenseId: EntityId) => {
        deleteExpense(expenseId);
      },
      removeGoods: (goodsId: EntityId) => {
        deleteGoodsItem(goodsId);
      },
      removeEvent: () => {
        if (!event) {
          return;
        }
        deleteTicketProgressByEventId(event.id);
        deleteExpensesByEventId(event.id);
        deleteGoodsItemsByEventId(event.id);
        deleteEvent(event.id);
      }
    };
  }, [
    deleteEvent,
    deleteExpense,
    deleteExpensesByEventId,
    deleteGoodsItem,
    deleteGoodsItemsByEventId,
    deleteTicketProgressByEventId,
    eventId,
    events,
    expenses,
    goodsItems,
    oshis,
    ticketProgresses,
    updateEvent,
    upsertTicketProgress
  ]);
};

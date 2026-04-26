import {
  EVENT_STAGE_LABELS,
  EXPENSE_CATEGORY_LABELS,
  EXPENSE_ENTRY_TYPE_LABELS
} from "@/lib/constants/display-labels";
import { formatCurrency } from "@/lib/formatters/currency";
import { toISODateString } from "@/lib/formatters/date";
import type { Event, Expense, GoodsItem, Oshi } from "@/types/domain";

const ISO_DATE_RE = /^\d{4}-\d{2}-\d{2}$/;
const ISO_DATETIME_RE = /^(\d{4}-\d{2}-\d{2})T/;

const PLANNED_STAGE_ORDER: Record<Event["stage"], number> = {
  confirmed: 0,
  applying: 1,
  watching: 2,
  attended: 99,
  skipped: 99,
  cancelled: 99
};

const RECORD_STAGE_ORDER: Record<Event["stage"], number> = {
  attended: 0,
  skipped: 1,
  cancelled: 2,
  confirmed: 99,
  applying: 99,
  watching: 99
};

const DAY_KIND_ORDER = ["planned_event", "event_record", "expense", "goods"] as const;

type DayKind = (typeof DAY_KIND_ORDER)[number];

type CalendarDayItemBase = {
  id: string;
  title: string;
  subtitle?: string;
  value?: string;
  route?: string;
};

export type CalendarDayGroup = {
  kind: DayKind;
  items: CalendarDayItemBase[];
};

export type CalendarMonthCell = {
  dateKey: string;
  dayLabel: string;
  inCurrentMonth: boolean;
};

type BuildDayGroupsInput = {
  selectedDate: string;
  events: Event[];
  expenses: Expense[];
  goodsItems: GoodsItem[];
  oshis: Oshi[];
};

const normalizeDateKey = (value?: string): string | null => {
  if (!value) {
    return null;
  }
  if (ISO_DATE_RE.test(value)) {
    return value;
  }
  const matched = value.match(ISO_DATETIME_RE);
  return matched?.[1] ?? null;
};

const parseDateKey = (dateKey: string): Date => {
  const [yearText, monthText, dayText] = dateKey.split("-");
  return new Date(Number(yearText), Number(monthText) - 1, Number(dayText));
};

const isRecordStage = (stage: Event["stage"]): boolean =>
  stage === "attended" || stage === "skipped" || stage === "cancelled";

const toOshiMap = (oshis: Oshi[]): Map<string, Oshi> => new Map(oshis.map((oshi) => [oshi.id, oshi]));

type GoodsWithOptionalPurchaseDate = GoodsItem & {
  purchaseDate?: string;
};

const getGoodsExplicitPurchaseDate = (item: GoodsItem): string | null =>
  normalizeDateKey((item as GoodsWithOptionalPurchaseDate).purchaseDate);

const getGoodsFallbackDate = (item: GoodsItem): string | null =>
  normalizeDateKey(item.updatedAt) ?? normalizeDateKey(item.createdAt);

export const resolveGoodsDateKey = (item: GoodsItem): string | null =>
  getGoodsExplicitPurchaseDate(item) ?? getGoodsFallbackDate(item);

const toSortedKinds = (groups: CalendarDayGroup[]): CalendarDayGroup[] =>
  [...groups].sort((a, b) => DAY_KIND_ORDER.indexOf(a.kind) - DAY_KIND_ORDER.indexOf(b.kind));

export const buildDayGroups = ({
  selectedDate,
  events,
  expenses,
  goodsItems,
  oshis
}: BuildDayGroupsInput): CalendarDayGroup[] => {
  const oshiMap = toOshiMap(oshis);
  const dayEvents = events.filter(
    (event) => !event.isArchived && normalizeDateKey(event.eventDate) === selectedDate
  );

  const plannedItems = dayEvents
    .filter((event) => !isRecordStage(event.stage))
    .sort((a, b) => {
      const stageDiff = PLANNED_STAGE_ORDER[a.stage] - PLANNED_STAGE_ORDER[b.stage];
      if (stageDiff !== 0) {
        return stageDiff;
      }
      return a.title.localeCompare(b.title, "ja");
    })
    .map((event) => ({
      id: event.id,
      title: event.title,
      subtitle: `${oshiMap.get(event.oshiId)?.name ?? "推し未設定"} ・ ${EVENT_STAGE_LABELS[event.stage]}`,
      route: `/events/${event.id}`
    }));

  const recordItems = dayEvents
    .filter((event) => isRecordStage(event.stage))
    .sort((a, b) => {
      const stageDiff = RECORD_STAGE_ORDER[a.stage] - RECORD_STAGE_ORDER[b.stage];
      if (stageDiff !== 0) {
        return stageDiff;
      }
      return b.updatedAt.localeCompare(a.updatedAt);
    })
    .map((event) => ({
      id: event.id,
      title: event.title,
      subtitle: `${oshiMap.get(event.oshiId)?.name ?? "推し未設定"} ・ ${EVENT_STAGE_LABELS[event.stage]}`,
      route: `/events/${event.id}`
    }));

  const expenseItems = expenses
    .filter((expense) => normalizeDateKey(expense.spentOn) === selectedDate)
    .sort((a, b) => b.createdAt.localeCompare(a.createdAt))
    .map((expense) => ({
      id: expense.id,
      title: EXPENSE_CATEGORY_LABELS[expense.category],
      subtitle: `${EXPENSE_ENTRY_TYPE_LABELS[expense.entryType]}${expense.note ? ` ・ ${expense.note}` : ""}`,
      value:
        expense.entryType === "refund"
          ? `+${formatCurrency(expense.amount)}`
          : formatCurrency(expense.amount),
      route: expense.eventId ? `/events/${expense.eventId}/expense/${expense.id}/edit` : undefined
    }));

  const purchasedGoods = goodsItems.filter((item) => item.status === "purchased");
  const goodsWithExplicitDate = purchasedGoods
    .filter((item) => getGoodsExplicitPurchaseDate(item) === selectedDate)
    .sort((a, b) => b.updatedAt.localeCompare(a.updatedAt));
  const goodsWithFallbackDate = purchasedGoods
    .filter(
      (item) =>
        getGoodsExplicitPurchaseDate(item) === null && getGoodsFallbackDate(item) === selectedDate
    )
    .sort((a, b) => b.updatedAt.localeCompare(a.updatedAt));

  const goodsItemsForDay = [...goodsWithExplicitDate, ...goodsWithFallbackDate].map((item) => ({
    id: item.id,
    title: item.name,
    subtitle: `${oshiMap.get(item.oshiId)?.name ?? "推し未設定"} ・ 購入済み${item.note ? ` ・ ${item.note}` : ""}`,
    value:
      typeof item.actualPrice === "number"
        ? formatCurrency(item.actualPrice)
        : typeof item.plannedPrice === "number"
          ? formatCurrency(item.plannedPrice)
          : "未設定",
    route: item.eventId ? `/events/${item.eventId}/goods/${item.id}/edit` : undefined
  }));

  return toSortedKinds([
    { kind: "planned_event", items: plannedItems },
    { kind: "event_record", items: recordItems },
    { kind: "expense", items: expenseItems },
    { kind: "goods", items: goodsItemsForDay }
  ]);
};

const increaseCount = (map: Map<string, number>, dateKey: string | null) => {
  if (!dateKey) {
    return;
  }
  map.set(dateKey, (map.get(dateKey) ?? 0) + 1);
};

export const buildDayCountMap = ({
  events,
  expenses,
  goodsItems
}: {
  events: Event[];
  expenses: Expense[];
  goodsItems: GoodsItem[];
}): Map<string, number> => {
  const map = new Map<string, number>();

  events
    .filter((event) => !event.isArchived)
    .forEach((event) => increaseCount(map, normalizeDateKey(event.eventDate)));

  expenses.forEach((expense) => increaseCount(map, normalizeDateKey(expense.spentOn)));

  goodsItems
    .filter((item) => item.status === "purchased")
    .forEach((item) => increaseCount(map, resolveGoodsDateKey(item)));

  return map;
};

export const createInitialMonth = (baseDate = new Date()): Date =>
  new Date(baseDate.getFullYear(), baseDate.getMonth(), 1);

export const shiftMonth = (monthDate: Date, diff: number): Date =>
  new Date(monthDate.getFullYear(), monthDate.getMonth() + diff, 1);

export const keepDayInMonth = (selectedDate: string, monthDate: Date): string => {
  const selected = parseDateKey(selectedDate);
  const lastDay = new Date(monthDate.getFullYear(), monthDate.getMonth() + 1, 0).getDate();
  const nextDay = Math.min(selected.getDate(), lastDay);
  return toISODateString(new Date(monthDate.getFullYear(), monthDate.getMonth(), nextDay));
};

export const buildMonthCells = (monthDate: Date): CalendarMonthCell[] => {
  const firstDate = new Date(monthDate.getFullYear(), monthDate.getMonth(), 1);
  const startWeekday = firstDate.getDay();
  const gridStart = new Date(monthDate.getFullYear(), monthDate.getMonth(), 1 - startWeekday);

  return Array.from({ length: 42 }, (_, index) => {
    const current = new Date(gridStart.getFullYear(), gridStart.getMonth(), gridStart.getDate() + index);
    const inCurrentMonth =
      current.getFullYear() === monthDate.getFullYear() && current.getMonth() === monthDate.getMonth();
    return {
      dateKey: toISODateString(current),
      dayLabel: String(current.getDate()),
      inCurrentMonth
    };
  });
};

export const formatMonthLabel = (monthDate: Date): string =>
  `${monthDate.getFullYear()}年${monthDate.getMonth() + 1}月`;

export const formatSelectedDateLabel = (dateKey: string): string => {
  const date = parseDateKey(dateKey);
  const weekday = new Intl.DateTimeFormat("ja-JP", { weekday: "short" }).format(date);
  return `${date.getFullYear()}年${date.getMonth() + 1}月${date.getDate()}日（${weekday}）`;
};

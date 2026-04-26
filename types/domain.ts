export type ISODateString = string;
export type ISODateTimeString = string;
export type EntityId = string;

export type BaseEntity = {
  id: EntityId;
  createdAt: ISODateTimeString;
  updatedAt: ISODateTimeString;
};

export type Oshi = BaseEntity & {
  name: string;
  photoUri?: string;
  groupName?: string;
  memo?: string;
  sortOrder: number;
  isArchived: boolean;
};

export type EventStage =
  | "watching"
  | "applying"
  | "confirmed"
  | "attended"
  | "skipped"
  | "cancelled";

export type Event = BaseEntity & {
  oshiId: EntityId;
  title: string;
  eventDate: ISODateString;
  venue?: string;
  stage: EventStage;
  isArchived: boolean;
  archivedAt?: ISODateTimeString;
  memo?: string;
};

export type TicketStatus =
  | "none"
  | "to_apply"
  | "applied"
  | "won_unpaid"
  | "paid"
  | "issued"
  | "lost";

export type TicketProgress = BaseEntity & {
  eventId: EntityId;
  status: TicketStatus;
  note?: string;
};

export type ExpenseCategory =
  | "ticket"
  | "transport"
  | "lodging"
  | "goods"
  | "food"
  | "other";

export type ExpenseEntryType = "expense" | "refund";

export type Expense = BaseEntity & {
  oshiId: EntityId;
  eventId?: EntityId;
  category: ExpenseCategory;
  entryType: ExpenseEntryType;
  amount: number;
  spentOn: ISODateString;
  note?: string;
};

export type GoodsStatus = "planned" | "purchased" | "cancelled";

export type GoodsItem = BaseEntity & {
  oshiId: EntityId;
  eventId?: EntityId;
  name: string;
  status: GoodsStatus;
  plannedPrice?: number;
  actualPrice?: number;
  note?: string;
};

export type PremiumStatus =
  | "inactive"
  | "trialing"
  | "active"
  | "grace"
  | "expired";

export type PlanState = {
  hasProLifetime: boolean;
  premiumStatus: PremiumStatus;
};

export const EVENT_STAGES: EventStage[] = [
  "watching",
  "applying",
  "confirmed",
  "attended",
  "skipped",
  "cancelled"
];

export const TICKET_STATUSES: TicketStatus[] = [
  "none",
  "to_apply",
  "applied",
  "won_unpaid",
  "paid",
  "issued",
  "lost"
];

export const EXPENSE_CATEGORIES: ExpenseCategory[] = [
  "ticket",
  "transport",
  "lodging",
  "goods",
  "food",
  "other"
];

export const EXPENSE_ENTRY_TYPES: ExpenseEntryType[] = ["expense", "refund"];

export const GOODS_STATUSES: GoodsStatus[] = ["planned", "purchased", "cancelled"];

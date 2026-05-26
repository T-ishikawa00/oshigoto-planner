import type {
  EventStage,
  ExpenseCategory,
  ExpenseEntryType,
  GoodsStatus,
  PremiumStatus,
  TicketStatus
} from "@/types/domain";
import type { EffectivePlan } from "@/types/plan";
import type { EventListFilter, UpgradeReason } from "@/types/ui";

export const EVENT_STAGE_LABELS: Record<EventStage, string> = {
  watching: "検討中",
  applying: "申込中",
  confirmed: "確定",
  attended: "参加済み",
  skipped: "見送り",
  cancelled: "中止"
};

export const TICKET_STATUS_LABELS: Record<TicketStatus, string> = {
  none: "未設定",
  to_apply: "申込予定",
  applied: "申込済み",
  won_unpaid: "当選（未払い）",
  paid: "支払い済み",
  issued: "発券済み",
  lost: "落選"
};

export const EXPENSE_CATEGORY_LABELS: Record<ExpenseCategory, string> = {
  ticket: "チケット",
  transport: "交通",
  lodging: "宿泊",
  goods: "グッズ",
  food: "飲食",
  other: "その他"
};

export const EXPENSE_ENTRY_TYPE_LABELS: Record<ExpenseEntryType, string> = {
  expense: "支出",
  refund: "返金"
};

export const GOODS_STATUS_LABELS: Record<GoodsStatus, string> = {
  planned: "購入予定",
  purchased: "購入済み",
  cancelled: "キャンセル"
};

export const FILTER_LABELS: Record<EventListFilter, string> = {
  upcoming: "今後",
  past: "過去"
};

export const PLAN_LABELS: Record<EffectivePlan, string> = {
  free: "Free",
  pro: "Pro（既存買い切り）",
  premium: "Premium"
};

export const PREMIUM_STATUS_LABELS: Record<PremiumStatus, string> = {
  inactive: "無効",
  trialing: "トライアル中",
  active: "有効",
  grace: "猶予期間",
  expired: "期限切れ"
};

export const UPGRADE_REASON_LABELS: Record<Exclude<UpgradeReason, null>, string> = {
  oshi_limit: "Free プランは推し登録が 1 名までです。",
  event_limit: "Free プランはイベント登録が 10 件までです。"
};

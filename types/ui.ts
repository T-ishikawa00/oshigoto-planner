export type EventListFilter = "upcoming" | "past";

export type UpgradeReason = "oshi_limit" | "event_limit" | null;

export type UpgradePromptState = {
  isVisible: boolean;
  reason: UpgradeReason;
};

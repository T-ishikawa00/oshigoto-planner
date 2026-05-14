import type { BenefitReward } from "@/types/benefit";

export const AD_WATCH_POINT_AMOUNT = 10;
export const DAILY_AD_WATCH_LIMIT = 3;

export const BENEFIT_REWARDS: BenefitReward[] = [
  {
    key: "ad_free_day",
    kind: "ad_free",
    title: "広告なし 1日",
    requiredPoints: 60,
    description: "広告表示を1日だけ非表示にします。",
    durationDays: 1
  }
];

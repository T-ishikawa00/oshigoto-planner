import type { BenefitReward } from "@/types/benefit";

export const AD_WATCH_POINT_AMOUNT = 10;
export const DAILY_AD_WATCH_LIMIT = 3;

export const BENEFIT_REWARDS: BenefitReward[] = [
  {
    key: "ad_free_day",
    kind: "ad_free",
    title: "広告なし 1日",
    requiredPoints: 60,
    description: "特典タブ内の仮状態として、広告なしの体験を確認します。",
    durationDays: 1
  },
  {
    key: "paid_feature_pass_7_days",
    kind: "paid_feature_pass",
    title: "有料機能体験パス 7日",
    requiredPoints: 300,
    description: "有料機能を短期間だけ試すための体験パスです。",
    durationDays: 7
  },
  {
    key: "paid_feature_pass_30_days",
    kind: "paid_feature_pass",
    title: "有料機能体験パス 30日",
    requiredPoints: 1000,
    description: "有料機能を少し長めに試すための体験パスです。",
    durationDays: 30
  }
];

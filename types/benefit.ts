export type BenefitRewardKey =
  | "ad_free_day"
  | "paid_feature_pass_7_days"
  | "paid_feature_pass_30_days";

export type BenefitRewardKind = "ad_free" | "paid_feature_pass";

export type BenefitReward = {
  key: BenefitRewardKey;
  kind: BenefitRewardKind;
  title: string;
  requiredPoints: number;
  description: string;
  durationDays?: number;
};

export type BenefitExchangeStatus =
  | "available"
  | "insufficient_points"
  | "premium_unnecessary"
  | "pro_unnecessary"
  | "pass_active"
  | "active";

export type BenefitState = {
  supportPointBalance: number;
  lastAdWatchDate?: string;
  todayAdWatchCount: number;
  adFreeUntil?: string;
  paidFeaturePassUntil?: string;
};

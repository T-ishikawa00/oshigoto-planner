import type { PlanState, PremiumStatus } from "@/types/domain";
import type { EffectivePlan } from "@/types/plan";

const PREMIUM_ACTIVE_STATUSES: PremiumStatus[] = ["trialing", "active", "grace"];

export const getEffectivePlan = (planState: PlanState): EffectivePlan => {
  if (planState.hasProLifetime) {
    return "pro";
  }
  if (PREMIUM_ACTIVE_STATUSES.includes(planState.premiumStatus)) {
    return "premium";
  }
  return "free";
};

export const isAdsRemoved = (planState: PlanState): boolean =>
  getEffectivePlan(planState) !== "free";

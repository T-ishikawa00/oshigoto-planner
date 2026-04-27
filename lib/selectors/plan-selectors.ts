import type { PlanState, PremiumStatus } from "@/types/domain";
import type { EffectivePlan, PlanCustomerSnapshot } from "@/types/plan";

const PREMIUM_ACTIVE_STATUSES: PremiumStatus[] = ["trialing", "active", "grace"];

export const getEffectivePlanFromCustomerSnapshot = (
  customerSnapshot?: PlanCustomerSnapshot | null
): EffectivePlan => {
  if (customerSnapshot?.proEntitlement?.isActive === true) {
    return "pro";
  }
  if (customerSnapshot?.premiumEntitlement?.isActive === true) {
    return "premium";
  }
  return "free";
};

export const getEffectivePlanFromPlanState = (planState: PlanState): EffectivePlan => {
  if (planState.hasProLifetime) {
    return "pro";
  }
  if (PREMIUM_ACTIVE_STATUSES.includes(planState.premiumStatus)) {
    return "premium";
  }
  return "free";
};

export const getEffectivePlan = (
  planState: PlanState,
  customerSnapshot?: PlanCustomerSnapshot | null
): EffectivePlan => {
  if (customerSnapshot) {
    return getEffectivePlanFromCustomerSnapshot(customerSnapshot);
  }
  return getEffectivePlanFromPlanState(planState);
};

export const isAdsRemoved = (
  planState: PlanState,
  customerSnapshot?: PlanCustomerSnapshot | null
): boolean => getEffectivePlan(planState, customerSnapshot) !== "free";

import { FREE_EVENT_LIMIT, FREE_OSHI_LIMIT } from "@/lib/constants/plan-limits";
import { getEffectivePlan, isAdsRemoved } from "@/lib/selectors/plan-selectors";
import type { PlanState } from "@/types/domain";
import type { PlanCustomerSnapshot } from "@/types/plan";

export const canCreateOshi = (
  planState: PlanState,
  activeOshiCount: number,
  customerSnapshot?: PlanCustomerSnapshot | null
): boolean => {
  const effectivePlan = getEffectivePlan(planState, customerSnapshot);
  if (effectivePlan !== "free") {
    return true;
  }
  return activeOshiCount < FREE_OSHI_LIMIT;
};

export const canCreateEvent = (
  planState: PlanState,
  activeEventCount: number,
  customerSnapshot?: PlanCustomerSnapshot | null
): boolean => {
  const effectivePlan = getEffectivePlan(planState, customerSnapshot);
  if (effectivePlan !== "free") {
    return true;
  }
  return activeEventCount < FREE_EVENT_LIMIT;
};

export { getEffectivePlan, isAdsRemoved };

import { FREE_EVENT_LIMIT, FREE_OSHI_LIMIT } from "@/lib/constants/plan-limits";
import { getEffectivePlan, isAdsRemoved } from "@/lib/selectors/plan-selectors";
import type { PlanState } from "@/types/domain";

export const canCreateOshi = (planState: PlanState, activeOshiCount: number): boolean => {
  const effectivePlan = getEffectivePlan(planState);
  if (effectivePlan !== "free") {
    return true;
  }
  return activeOshiCount < FREE_OSHI_LIMIT;
};

export const canCreateEvent = (planState: PlanState, activeEventCount: number): boolean => {
  const effectivePlan = getEffectivePlan(planState);
  if (effectivePlan !== "free") {
    return true;
  }
  return activeEventCount < FREE_EVENT_LIMIT;
};

export { getEffectivePlan, isAdsRemoved };

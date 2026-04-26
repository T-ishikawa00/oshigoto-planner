import { useMemo } from "react";

import {
  canCreateEvent,
  canCreateOshi,
  getEffectivePlan,
  isAdsRemoved
} from "@/lib/guards/entitlement";
import { useEventStore } from "@/store/event-store";
import { useOshiStore } from "@/store/oshi-store";
import { usePlanStore } from "@/store/plan-store";

export const usePlanEntitlements = () => {
  const planState = usePlanStore((state) => state.planState);
  const oshis = useOshiStore((state) => state.oshis);
  const events = useEventStore((state) => state.events);

  return useMemo(() => {
    const activeOshiCount = oshis.filter((oshi) => !oshi.isArchived).length;
    const activeEventCount = events.filter((event) => !event.isArchived).length;
    const effectivePlan = getEffectivePlan(planState);

    return {
      planState,
      effectivePlan,
      adsRemoved: isAdsRemoved(planState),
      activeOshiCount,
      activeEventCount,
      canCreateMoreOshi: canCreateOshi(planState, activeOshiCount),
      canCreateMoreEvent: canCreateEvent(planState, activeEventCount)
    };
  }, [events, oshis, planState]);
};

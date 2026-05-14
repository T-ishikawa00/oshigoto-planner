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
import {
  getLocalDateString,
  isLocalDateActive,
  useBenefitStore
} from "@/store/benefit-store";

export const usePlanEntitlements = () => {
  const planState = usePlanStore((state) => state.planState);
  const customerSnapshot = usePlanStore((state) => state.customerSnapshot);
  const planSyncStatus = usePlanStore((state) => state.syncStatus);
  const planSyncErrorMessage = usePlanStore((state) => state.syncErrorMessage);
  const lastPlanSyncedAt = usePlanStore((state) => state.lastSyncedAt);
  const oshis = useOshiStore((state) => state.oshis);
  const events = useEventStore((state) => state.events);
  const adFreeUntil = useBenefitStore((state) => state.adFreeUntil);

  return useMemo(() => {
    const activeOshiCount = oshis.filter((oshi) => !oshi.isArchived).length;
    const activeEventCount = events.filter((event) => !event.isArchived).length;
    const effectivePlan = getEffectivePlan(planState, customerSnapshot);
    const hasRewardAdFree = isLocalDateActive(adFreeUntil, getLocalDateString());

    return {
      planState,
      customerSnapshot,
      planSyncStatus,
      planSyncErrorMessage,
      lastPlanSyncedAt,
      effectivePlan,
      adsRemoved: isAdsRemoved(planState, customerSnapshot) || hasRewardAdFree,
      activeOshiCount,
      activeEventCount,
      canCreateMoreOshi: canCreateOshi(planState, activeOshiCount, customerSnapshot),
      canCreateMoreEvent: canCreateEvent(planState, activeEventCount, customerSnapshot)
    };
  }, [
    customerSnapshot,
    adFreeUntil,
    events,
    lastPlanSyncedAt,
    oshis,
    planState,
    planSyncErrorMessage,
    planSyncStatus
  ]);
};

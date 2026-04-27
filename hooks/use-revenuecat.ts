import { useCallback, useEffect, useState } from "react";

import {
  fetchCustomerInfo,
  fetchOfferings,
  initializeRevenueCat,
  purchasePackage,
  restorePurchases,
  type RevenueCatPurchaseInput
} from "@/lib/services/revenuecat-client";
import { usePlanStore } from "@/store/plan-store";
import type { PlanCustomerSnapshot, PlanOfferingsSnapshot } from "@/types/plan";

type UseRevenueCatOptions = {
  autoRefresh?: boolean;
};

const emptyOfferings: PlanOfferingsSnapshot = {
  current: null,
  all: [],
  lastFetchedAt: null
};

const toError = (error: unknown): Error =>
  error instanceof Error ? error : new Error("RevenueCat operation failed.");

export const useRevenueCat = ({ autoRefresh = false }: UseRevenueCatOptions = {}) => {
  const customerSnapshot = usePlanStore((state) => state.customerSnapshot);
  const setCustomerInfoSnapshot = usePlanStore((state) => state.setCustomerInfoSnapshot);
  const setPlanSyncStatus = usePlanStore((state) => state.setPlanSyncStatus);
  const syncStatus = usePlanStore((state) => state.syncStatus);
  const syncErrorMessage = usePlanStore((state) => state.syncErrorMessage);

  const [isInitialized, setIsInitialized] = useState(false);
  const [isConfigured, setIsConfigured] = useState(false);
  const [offerings, setOfferings] = useState<PlanOfferingsSnapshot>(emptyOfferings);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<Error | null>(null);

  const refresh = useCallback(async (): Promise<PlanCustomerSnapshot | null> => {
    setIsLoading(true);
    setError(null);
    setPlanSyncStatus("loading");

    try {
      const initialization = await initializeRevenueCat();
      setIsInitialized(initialization.isInitialized);
      setIsConfigured(initialization.isConfigured);

      const [nextCustomerSnapshot, nextOfferings] = await Promise.all([
        fetchCustomerInfo(),
        fetchOfferings()
      ]);
      setCustomerInfoSnapshot(nextCustomerSnapshot);
      setOfferings(nextOfferings);
      return nextCustomerSnapshot;
    } catch (caughtError) {
      const nextError = toError(caughtError);
      setError(nextError);
      setPlanSyncStatus("error", nextError.message);
      return null;
    } finally {
      setIsLoading(false);
    }
  }, [setCustomerInfoSnapshot, setPlanSyncStatus]);

  const purchase = useCallback(
    async (input: RevenueCatPurchaseInput): Promise<PlanCustomerSnapshot | null> => {
      setIsLoading(true);
      setError(null);
      setPlanSyncStatus("loading");

      try {
        const nextCustomerSnapshot = await purchasePackage(input);
        setCustomerInfoSnapshot(nextCustomerSnapshot);
        return nextCustomerSnapshot;
      } catch (caughtError) {
        const nextError = toError(caughtError);
        setError(nextError);
        setPlanSyncStatus("error", nextError.message);
        return null;
      } finally {
        setIsLoading(false);
      }
    },
    [setCustomerInfoSnapshot, setPlanSyncStatus]
  );

  const restore = useCallback(async (): Promise<PlanCustomerSnapshot | null> => {
    setIsLoading(true);
    setError(null);
    setPlanSyncStatus("loading");

    try {
      const nextCustomerSnapshot = await restorePurchases();
      setCustomerInfoSnapshot(nextCustomerSnapshot);
      return nextCustomerSnapshot;
    } catch (caughtError) {
      const nextError = toError(caughtError);
      setError(nextError);
      setPlanSyncStatus("error", nextError.message);
      return null;
    } finally {
      setIsLoading(false);
    }
  }, [setCustomerInfoSnapshot, setPlanSyncStatus]);

  useEffect(() => {
    if (!autoRefresh) {
      return;
    }
    void refresh();
  }, [autoRefresh, refresh]);

  return {
    isInitialized,
    isConfigured,
    customerSnapshot,
    offerings,
    isLoading: isLoading || syncStatus === "loading",
    error,
    syncStatus,
    syncErrorMessage,
    refresh,
    purchase,
    restore
  };
};

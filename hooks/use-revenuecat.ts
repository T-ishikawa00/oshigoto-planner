import { useCallback, useEffect, useState } from "react";

import {
  addCustomerInfoUpdateListener,
  fetchCustomerInfo,
  fetchOfferings,
  initializeRevenueCat,
  purchasePackage,
  restorePurchases,
  RevenueCatNotConfiguredError,
  type RevenueCatInitializationResult,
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

const isSafeNoopReason = (initialization: RevenueCatInitializationResult): boolean =>
  initialization.reason === "disabled" ||
  initialization.reason === "expo_go" ||
  initialization.reason === "unsupported_platform";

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

  const initialize = useCallback(async (): Promise<RevenueCatInitializationResult> => {
    const initialization = await initializeRevenueCat();
    setIsInitialized(initialization.isInitialized);
    setIsConfigured(initialization.isConfigured);
    return initialization;
  }, []);

  const toNotConfiguredError = useCallback(
    (initialization: RevenueCatInitializationResult) =>
      new RevenueCatNotConfiguredError(`initializeRevenueCat:${initialization.reason}`),
    []
  );

  const refreshCustomerInfo = useCallback(async (): Promise<PlanCustomerSnapshot | null> => {
    setIsLoading(true);
    setError(null);
    setPlanSyncStatus("loading");

    try {
      const initialization = await initialize();
      if (!initialization.isConfigured) {
        const nextCustomerSnapshot = await fetchCustomerInfo();
        setCustomerInfoSnapshot(nextCustomerSnapshot);
        if (isSafeNoopReason(initialization)) {
          setPlanSyncStatus("ready");
          return nextCustomerSnapshot;
        }

        const nextError = toNotConfiguredError(initialization);
        setError(nextError);
        setPlanSyncStatus("error", nextError.message);
        return nextCustomerSnapshot;
      }

      const nextCustomerSnapshot = await fetchCustomerInfo();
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
  }, [initialize, setCustomerInfoSnapshot, setPlanSyncStatus, toNotConfiguredError]);

  const refreshOfferings = useCallback(async (): Promise<PlanOfferingsSnapshot> => {
    setError(null);

    try {
      const initialization = await initialize();
      if (!initialization.isConfigured) {
        const nextOfferings = await fetchOfferings();
        setOfferings(nextOfferings);
        if (isSafeNoopReason(initialization)) {
          return nextOfferings;
        }

        const nextError = toNotConfiguredError(initialization);
        setError(nextError);
        return nextOfferings;
      }

      const nextOfferings = await fetchOfferings();
      setOfferings(nextOfferings);
      return nextOfferings;
    } catch (caughtError) {
      const nextError = toError(caughtError);
      setError(nextError);
      return emptyOfferings;
    }
  }, [initialize, toNotConfiguredError]);

  const refresh = useCallback(async (): Promise<PlanCustomerSnapshot | null> => {
    const nextCustomerSnapshot = await refreshCustomerInfo();
    await refreshOfferings();
    return nextCustomerSnapshot;
  }, [refreshCustomerInfo, refreshOfferings]);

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

  useEffect(() => {
    if (!autoRefresh || !isConfigured) {
      return;
    }

    try {
      const listenerHandle = addCustomerInfoUpdateListener((nextCustomerSnapshot) => {
        setCustomerInfoSnapshot(nextCustomerSnapshot);
      });

      return () => {
        listenerHandle.remove();
      };
    } catch (caughtError) {
      const nextError = toError(caughtError);
      setError(nextError);
      setPlanSyncStatus("error", nextError.message);
    }
  }, [autoRefresh, isConfigured, setCustomerInfoSnapshot, setPlanSyncStatus]);

  return {
    initialize,
    isInitialized,
    isConfigured,
    customerSnapshot,
    offeringsSnapshot: offerings,
    offerings,
    isLoading: isLoading || syncStatus === "loading",
    error,
    syncStatus,
    syncErrorMessage,
    refreshCustomerInfo,
    refreshOfferings,
    refresh,
    purchase,
    restore
  };
};

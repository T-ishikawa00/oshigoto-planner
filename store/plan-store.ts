import AsyncStorage from "@react-native-async-storage/async-storage";

import { STORAGE_KEYS } from "@/lib/constants/storage-keys";
import type { PlanState } from "@/types/domain";
import type { PlanCustomerSnapshot, PlanSyncStatus } from "@/types/plan";

const { create } = require("zustand") as typeof import("zustand");
const { createJSONStorage, persist } = require("zustand/middleware") as typeof import("zustand/middleware");

type PlanStore = {
  planState: PlanState;
  customerSnapshot: PlanCustomerSnapshot | null;
  syncStatus: PlanSyncStatus;
  syncErrorMessage: string | null;
  lastSyncedAt: string | null;
  setCustomerInfoSnapshot: (snapshot: PlanCustomerSnapshot) => void;
  clearCustomerInfoSnapshot: () => void;
  setPlanSyncStatus: (status: PlanSyncStatus, errorMessage?: string | null) => void;
  /** @deprecated Replace with CustomerInfo sync when RevenueCat is connected. */
  purchaseProLifetime: () => void;
  /** @deprecated Premium free trial is not part of the production plan. */
  startPremiumTrial: () => void;
  /** @deprecated Replace with CustomerInfo sync when RevenueCat is connected. */
  activatePremium: () => void;
  /** @deprecated Replace with CustomerInfo sync when RevenueCat is connected. */
  expirePremium: () => void;
  /** @deprecated Replace with CustomerInfo sync when RevenueCat is connected. */
  resetToFree: () => void;
  /** @deprecated Replace with restorePurchases result sync when RevenueCat is connected. */
  restorePurchases: () => void;
};

const defaultPlanState: PlanState = {
  hasProLifetime: false,
  premiumStatus: "inactive"
};

const toSyncedSnapshot = (snapshot: PlanCustomerSnapshot): PlanCustomerSnapshot => {
  const lastSyncedAt = snapshot.lastSyncedAt ?? new Date().toISOString();
  return {
    ...snapshot,
    lastSyncedAt
  };
};

export const usePlanStore = create<PlanStore>()(
  persist(
    (set) => ({
      planState: defaultPlanState,
      customerSnapshot: null,
      syncStatus: "idle",
      syncErrorMessage: null,
      lastSyncedAt: null,
      setCustomerInfoSnapshot: (snapshot) => {
        const syncedSnapshot = toSyncedSnapshot(snapshot);
        set(() => ({
          customerSnapshot: syncedSnapshot,
          syncStatus: "ready",
          syncErrorMessage: null,
          lastSyncedAt: syncedSnapshot.lastSyncedAt ?? null
        }));
      },
      clearCustomerInfoSnapshot: () => {
        set(() => ({
          customerSnapshot: null,
          syncStatus: "idle",
          syncErrorMessage: null,
          lastSyncedAt: null
        }));
      },
      setPlanSyncStatus: (status, errorMessage = null) => {
        set(() => ({
          syncStatus: status,
          syncErrorMessage: status === "error" ? errorMessage : null
        }));
      },
      purchaseProLifetime: () => {
        set(() => ({
          planState: {
            hasProLifetime: true,
            premiumStatus: "inactive"
          }
        }));
      },
      startPremiumTrial: () => {
        set(() => ({
          planState: {
            hasProLifetime: false,
            premiumStatus: "trialing"
          }
        }));
      },
      activatePremium: () => {
        set(() => ({
          planState: {
            hasProLifetime: false,
            premiumStatus: "active"
          }
        }));
      },
      expirePremium: () => {
        set((state) => ({
          planState: {
            ...state.planState,
            premiumStatus: "expired"
          }
        }));
      },
      resetToFree: () => {
        set(() => ({
          planState: {
            hasProLifetime: false,
            premiumStatus: "inactive"
          }
        }));
      },
      restorePurchases: () => {
        set((state) => ({
          planState: { ...state.planState }
        }));
      }
    }),
    {
      name: STORAGE_KEYS.planState,
      storage: createJSONStorage(() => AsyncStorage),
      partialize: (state) => ({
        planState: state.planState,
        customerSnapshot: state.customerSnapshot,
        lastSyncedAt: state.lastSyncedAt
      })
    }
  )
);

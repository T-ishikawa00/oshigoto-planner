import AsyncStorage from "@react-native-async-storage/async-storage";

import { STORAGE_KEYS } from "@/lib/constants/storage-keys";
import type { PlanState } from "@/types/domain";

const { create } = require("zustand") as typeof import("zustand");
const { createJSONStorage, persist } = require("zustand/middleware") as typeof import("zustand/middleware");

type PlanStore = {
  planState: PlanState;
  purchaseProLifetime: () => void;
  startPremiumTrial: () => void;
  activatePremium: () => void;
  expirePremium: () => void;
  resetToFree: () => void;
  restorePurchases: () => void;
};

const defaultPlanState: PlanState = {
  hasProLifetime: false,
  premiumStatus: "inactive"
};

export const usePlanStore = create<PlanStore>()(
  persist(
    (set) => ({
      planState: defaultPlanState,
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
      storage: createJSONStorage(() => AsyncStorage)
    }
  )
);

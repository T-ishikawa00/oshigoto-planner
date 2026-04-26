import AsyncStorage from "@react-native-async-storage/async-storage";

import { AD_WATCH_POINT_AMOUNT, DAILY_AD_WATCH_LIMIT } from "@/lib/constants/benefits";
import { STORAGE_KEYS } from "@/lib/constants/storage-keys";
import type { BenefitReward, BenefitState } from "@/types/benefit";

const { create } = require("zustand") as typeof import("zustand");
const { createJSONStorage, persist } = require("zustand/middleware") as typeof import("zustand/middleware");

type BenefitStore = BenefitState & {
  syncAdWatchDate: () => void;
  receiveAdWatchPoints: () => boolean;
  exchangeReward: (reward: BenefitReward) => boolean;
};

const defaultBenefitState: BenefitState = {
  supportPointBalance: 0,
  todayAdWatchCount: 0
};

export const getLocalDateString = (date = new Date()): string => {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, "0");
  const day = String(date.getDate()).padStart(2, "0");
  return `${year}-${month}-${day}`;
};

export const addLocalDays = (dateString: string, days: number): string => {
  const [year, month, day] = dateString.split("-").map(Number);
  const date = new Date(year, month - 1, day);
  date.setDate(date.getDate() + days);
  return getLocalDateString(date);
};

export const isLocalDateActive = (untilDate: string | undefined, today = getLocalDateString()): boolean =>
  Boolean(untilDate && untilDate >= today);

const normalizeDailyAdState = (state: BenefitState, today = getLocalDateString()): BenefitState => {
  if (state.lastAdWatchDate === today) {
    return state;
  }

  return {
    ...state,
    lastAdWatchDate: today,
    todayAdWatchCount: 0
  };
};

export const useBenefitStore = create<BenefitStore>()(
  persist(
    (set, get) => ({
      ...defaultBenefitState,
      syncAdWatchDate: () => {
        set((state) => normalizeDailyAdState(state));
      },
      receiveAdWatchPoints: () => {
        const today = getLocalDateString();
        const current = normalizeDailyAdState(get(), today);

        if (current.todayAdWatchCount >= DAILY_AD_WATCH_LIMIT) {
          set(current);
          return false;
        }

        set({
          ...current,
          lastAdWatchDate: today,
          todayAdWatchCount: current.todayAdWatchCount + 1,
          supportPointBalance: current.supportPointBalance + AD_WATCH_POINT_AMOUNT
        });

        return true;
      },
      exchangeReward: (reward) => {
        const current = get();

        if (current.supportPointBalance < reward.requiredPoints) {
          return false;
        }

        const today = getLocalDateString();
        const nextState: Partial<BenefitState> = {
          supportPointBalance: current.supportPointBalance - reward.requiredPoints
        };

        if (reward.kind === "ad_free") {
          nextState.adFreeUntil = addLocalDays(today, reward.durationDays ?? 1);
        }

        if (reward.kind === "paid_feature_pass") {
          nextState.paidFeaturePassUntil = addLocalDays(today, reward.durationDays ?? 7);
        }

        set(nextState);
        return true;
      }
    }),
    {
      name: STORAGE_KEYS.benefits,
      storage: createJSONStorage(() => AsyncStorage)
    }
  )
);

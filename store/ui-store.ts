import { getCurrentMonthKey } from "@/lib/formatters/date";
import type { EventListFilter, UpgradeReason } from "@/types/ui";

const { create } = require("zustand") as typeof import("zustand");

type UiStore = {
  eventListFilter: EventListFilter;
  reportMonth: string;
  upgradePrompt: {
    isVisible: boolean;
    reason: UpgradeReason;
  };
  setEventListFilter: (filter: EventListFilter) => void;
  setReportMonth: (month: string) => void;
  openUpgradePrompt: (reason: Exclude<UpgradeReason, null>) => void;
  closeUpgradePrompt: () => void;
};

export const useUiStore = create<UiStore>((set) => ({
  eventListFilter: "upcoming",
  reportMonth: getCurrentMonthKey(),
  upgradePrompt: {
    isVisible: false,
    reason: null
  },
  setEventListFilter: (filter) => {
    set({ eventListFilter: filter });
  },
  setReportMonth: (month) => {
    set({ reportMonth: month });
  },
  openUpgradePrompt: (reason) => {
    set({ upgradePrompt: { isVisible: true, reason } });
  },
  closeUpgradePrompt: () => {
    set({ upgradePrompt: { isVisible: false, reason: null } });
  }
}));

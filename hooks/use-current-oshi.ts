import { useMemo } from "react";

import { useOshiStore } from "@/store/oshi-store";

const bySortOrder = <T extends { sortOrder: number }>(a: T, b: T): number => a.sortOrder - b.sortOrder;

export const useCurrentOshi = () => {
  const oshis = useOshiStore((state) => state.oshis);
  const currentOshiId = useOshiStore((state) => state.currentOshiId);
  const setCurrentOshi = useOshiStore((state) => state.setCurrentOshi);

  return useMemo(() => {
    const activeOshis = oshis.filter((oshi) => !oshi.isArchived).sort(bySortOrder);
    const currentOshi = activeOshis.find((oshi) => oshi.id === currentOshiId) ?? null;

    return {
      activeOshis,
      currentOshi,
      currentOshiId: currentOshi?.id ?? null,
      setCurrentOshi
    };
  }, [currentOshiId, oshis, setCurrentOshi]);
};

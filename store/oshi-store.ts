import AsyncStorage from "@react-native-async-storage/async-storage";

import { STORAGE_KEYS } from "@/lib/constants/storage-keys";
import type { EntityId, Oshi } from "@/types/domain";
import { generateId } from "@/utils/id";

const { create } = require("zustand") as typeof import("zustand");
const { createJSONStorage, persist } = require("zustand/middleware") as typeof import("zustand/middleware");

type CreateOshiInput = {
  name: string;
  photoUri?: string;
  groupName?: string;
  memo?: string;
};

type UpdateOshiInput = Partial<Omit<Oshi, "id" | "createdAt" | "updatedAt">>;

type OshiStore = {
  oshis: Oshi[];
  currentOshiId: EntityId | null;
  createOshi: (input: CreateOshiInput) => Oshi;
  updateOshi: (oshiId: EntityId, input: UpdateOshiInput) => void;
  setCurrentOshi: (oshiId: EntityId | null) => void;
  archiveOshi: (oshiId: EntityId) => void;
  restoreOshi: (oshiId: EntityId) => void;
  reorderOshis: (orderedIds: EntityId[]) => void;
};

const now = (): string => new Date().toISOString();
const bySortOrder = (a: Oshi, b: Oshi): number => a.sortOrder - b.sortOrder;

const getActiveOshis = (oshis: Oshi[]): Oshi[] => oshis.filter((oshi) => !oshi.isArchived).sort(bySortOrder);

const normalizeCurrentOshiId = (oshis: Oshi[], currentOshiId: EntityId | null): EntityId | null => {
  const active = getActiveOshis(oshis);
  if (active.length === 0) {
    return null;
  }
  if (currentOshiId && active.some((oshi) => oshi.id === currentOshiId)) {
    return currentOshiId;
  }
  return active[0].id;
};

export const useOshiStore = create<OshiStore>()(
  persist(
    (set, get) => ({
      oshis: [],
      currentOshiId: null,
      createOshi: (input) => {
        const timestamp = now();
        const nextSortOrder = get().oshis.length;
        const created: Oshi = {
          id: generateId(),
          name: input.name.trim(),
          photoUri: input.photoUri?.trim() || undefined,
          groupName: input.groupName?.trim() || undefined,
          memo: input.memo?.trim() || undefined,
          sortOrder: nextSortOrder,
          isArchived: false,
          createdAt: timestamp,
          updatedAt: timestamp
        };
        set((state) => {
          const nextOshis = [...state.oshis, created];
          return {
            oshis: nextOshis,
            currentOshiId: normalizeCurrentOshiId(nextOshis, state.currentOshiId)
          };
        });
        return created;
      },
      updateOshi: (oshiId, input) => {
        set((state) => {
          const nextOshis = state.oshis.map((oshi) =>
            oshi.id === oshiId
              ? {
                  ...oshi,
                  ...input,
                  name: input.name?.trim() ?? oshi.name,
                  photoUri:
                    input.photoUri === undefined ? oshi.photoUri : input.photoUri.trim() || undefined,
                  groupName:
                    input.groupName === undefined
                      ? oshi.groupName
                      : input.groupName.trim() || undefined,
                  memo: input.memo === undefined ? oshi.memo : input.memo.trim() || undefined,
                  updatedAt: now()
                }
              : oshi
          );
          return {
            oshis: nextOshis,
            currentOshiId: normalizeCurrentOshiId(nextOshis, state.currentOshiId)
          };
        });
      },
      setCurrentOshi: (oshiId) => {
        set((state) => ({
          currentOshiId: normalizeCurrentOshiId(state.oshis, oshiId)
        }));
      },
      archiveOshi: (oshiId) => {
        set((state) => {
          const activeBefore = getActiveOshis(state.oshis);
          const archivedIndex = activeBefore.findIndex((oshi) => oshi.id === oshiId);
          const nextOshis = state.oshis.map((oshi) =>
            oshi.id === oshiId ? { ...oshi, isArchived: true, updatedAt: now() } : oshi
          );

          if (state.currentOshiId !== oshiId) {
            return {
              oshis: nextOshis,
              currentOshiId: normalizeCurrentOshiId(nextOshis, state.currentOshiId)
            };
          }

          const activeAfter = getActiveOshis(nextOshis);
          const nextCurrentOshiId =
            activeAfter[archivedIndex]?.id ?? activeAfter[0]?.id ?? null;

          return {
            oshis: nextOshis,
            currentOshiId: nextCurrentOshiId
          };
        });
      },
      restoreOshi: (oshiId) => {
        set((state) => {
          const nextOshis = state.oshis.map((oshi) =>
            oshi.id === oshiId ? { ...oshi, isArchived: false, updatedAt: now() } : oshi
          );
          return {
            oshis: nextOshis,
            currentOshiId: normalizeCurrentOshiId(nextOshis, state.currentOshiId)
          };
        });
      },
      reorderOshis: (orderedIds) => {
        const orderMap = new Map(orderedIds.map((id, index) => [id, index]));
        set((state) => {
          const nextOshis = state.oshis.map((oshi) => ({
            ...oshi,
            sortOrder: orderMap.get(oshi.id) ?? oshi.sortOrder,
            updatedAt: now()
          }));
          return {
            oshis: nextOshis,
            currentOshiId: normalizeCurrentOshiId(nextOshis, state.currentOshiId)
          };
        });
      }
    }),
    {
      name: STORAGE_KEYS.oshi,
      storage: createJSONStorage(() => AsyncStorage),
      merge: (persistedState, currentState) => {
        const typedPersisted = (persistedState ?? {}) as Partial<OshiStore>;
        const merged = {
          ...currentState,
          ...typedPersisted
        };
        return {
          ...merged,
          oshis: merged.oshis ?? [],
          currentOshiId: normalizeCurrentOshiId(merged.oshis ?? [], merged.currentOshiId ?? null)
        };
      }
    }
  )
);

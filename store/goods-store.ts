import AsyncStorage from "@react-native-async-storage/async-storage";

import { STORAGE_KEYS } from "@/lib/constants/storage-keys";
import type { EntityId, GoodsItem, GoodsStatus } from "@/types/domain";
import { generateId } from "@/utils/id";

const { create } = require("zustand") as typeof import("zustand");
const { createJSONStorage, persist } = require("zustand/middleware") as typeof import("zustand/middleware");

type CreateGoodsInput = {
  oshiId: EntityId;
  eventId?: EntityId;
  name: string;
  status: GoodsStatus;
  plannedPrice?: number;
  actualPrice?: number;
  note?: string;
};

type UpdateGoodsInput = Partial<Omit<GoodsItem, "id" | "createdAt" | "updatedAt">>;

type GoodsStore = {
  goodsItems: GoodsItem[];
  createGoodsItem: (input: CreateGoodsInput) => GoodsItem;
  updateGoodsItem: (goodsId: EntityId, input: UpdateGoodsInput) => void;
  deleteGoodsItem: (goodsId: EntityId) => void;
  deleteGoodsItemsByEventId: (eventId: EntityId) => void;
};

const now = (): string => new Date().toISOString();

export const useGoodsStore = create<GoodsStore>()(
  persist(
    (set) => ({
      goodsItems: [],
      createGoodsItem: (input) => {
        const timestamp = now();
        const created: GoodsItem = {
          id: generateId(),
          oshiId: input.oshiId,
          eventId: input.eventId,
          name: input.name.trim(),
          status: input.status,
          plannedPrice: input.plannedPrice,
          actualPrice: input.actualPrice,
          note: input.note?.trim() || undefined,
          createdAt: timestamp,
          updatedAt: timestamp
        };
        set((state) => ({ goodsItems: [...state.goodsItems, created] }));
        return created;
      },
      updateGoodsItem: (goodsId, input) => {
        set((state) => ({
          goodsItems: state.goodsItems.map((item) =>
            item.id === goodsId
              ? {
                  ...item,
                  ...input,
                  name: input.name?.trim() ?? item.name,
                  note: input.note === undefined ? item.note : input.note.trim() || undefined,
                  updatedAt: now()
                }
              : item
          )
        }));
      },
      deleteGoodsItem: (goodsId) => {
        set((state) => ({
          goodsItems: state.goodsItems.filter((item) => item.id !== goodsId)
        }));
      },
      deleteGoodsItemsByEventId: (eventId) => {
        set((state) => ({
          goodsItems: state.goodsItems.filter((item) => item.eventId !== eventId)
        }));
      }
    }),
    {
      name: STORAGE_KEYS.goods,
      storage: createJSONStorage(() => AsyncStorage)
    }
  )
);

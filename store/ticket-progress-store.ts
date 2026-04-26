import AsyncStorage from "@react-native-async-storage/async-storage";

import { STORAGE_KEYS } from "@/lib/constants/storage-keys";
import type { EntityId, TicketProgress, TicketStatus } from "@/types/domain";
import { generateId } from "@/utils/id";

const { create } = require("zustand") as typeof import("zustand");
const { createJSONStorage, persist } = require("zustand/middleware") as typeof import("zustand/middleware");

type TicketStore = {
  ticketProgresses: TicketProgress[];
  createInitialTicketProgress: (eventId: EntityId, status?: TicketStatus) => TicketProgress;
  updateTicketProgress: (
    eventId: EntityId,
    input: Partial<Pick<TicketProgress, "status" | "note">>
  ) => void;
  upsertTicketProgress: (eventId: EntityId, status: TicketStatus, note?: string) => void;
  deleteTicketProgressByEventId: (eventId: EntityId) => void;
};

const now = (): string => new Date().toISOString();

export const useTicketProgressStore = create<TicketStore>()(
  persist(
    (set, get) => ({
      ticketProgresses: [],
      createInitialTicketProgress: (eventId, status = "none") => {
        const existing = get().ticketProgresses.find((item) => item.eventId === eventId);
        if (existing) {
          return existing;
        }
        const timestamp = now();
        const created: TicketProgress = {
          id: generateId(),
          eventId,
          status,
          createdAt: timestamp,
          updatedAt: timestamp
        };
        set((state) => ({ ticketProgresses: [...state.ticketProgresses, created] }));
        return created;
      },
      updateTicketProgress: (eventId, input) => {
        set((state) => ({
          ticketProgresses: state.ticketProgresses.map((item) =>
            item.eventId === eventId
              ? {
                  ...item,
                  ...input,
                  note: input.note === undefined ? item.note : input.note.trim() || undefined,
                  updatedAt: now()
                }
              : item
          )
        }));
      },
      upsertTicketProgress: (eventId, status, note) => {
        const existing = get().ticketProgresses.find((item) => item.eventId === eventId);
        if (!existing) {
          const timestamp = now();
          const created: TicketProgress = {
            id: generateId(),
            eventId,
            status,
            note: note?.trim() || undefined,
            createdAt: timestamp,
            updatedAt: timestamp
          };
          set((state) => ({ ticketProgresses: [...state.ticketProgresses, created] }));
          return;
        }
        set((state) => ({
          ticketProgresses: state.ticketProgresses.map((item) =>
            item.eventId === eventId
              ? { ...item, status, note: note?.trim() || undefined, updatedAt: now() }
              : item
          )
        }));
      },
      deleteTicketProgressByEventId: (eventId) => {
        set((state) => ({
          ticketProgresses: state.ticketProgresses.filter((item) => item.eventId !== eventId)
        }));
      }
    }),
    {
      name: STORAGE_KEYS.ticketProgress,
      storage: createJSONStorage(() => AsyncStorage)
    }
  )
);

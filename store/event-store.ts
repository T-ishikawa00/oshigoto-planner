import AsyncStorage from "@react-native-async-storage/async-storage";

import { STORAGE_KEYS } from "@/lib/constants/storage-keys";
import type { EntityId, Event, EventStage, ISODateString } from "@/types/domain";
import { generateId } from "@/utils/id";

const { create } = require("zustand") as typeof import("zustand");
const { createJSONStorage, persist } = require("zustand/middleware") as typeof import("zustand/middleware");

type CreateEventInput = {
  oshiId: EntityId;
  title: string;
  eventDate: ISODateString;
  venue?: string;
  stage?: EventStage;
  memo?: string;
};

type UpdateEventInput = Partial<Omit<Event, "id" | "createdAt" | "updatedAt">>;

type EventStore = {
  events: Event[];
  createEvent: (input: CreateEventInput) => Event;
  updateEvent: (eventId: EntityId, input: UpdateEventInput) => void;
  deleteEvent: (eventId: EntityId) => void;
  archiveEvent: (eventId: EntityId) => void;
  restoreEvent: (eventId: EntityId) => void;
};

const now = (): string => new Date().toISOString();

export const useEventStore = create<EventStore>()(
  persist(
    (set) => ({
      events: [],
      createEvent: (input) => {
        const timestamp = now();
        const created: Event = {
          id: generateId(),
          oshiId: input.oshiId,
          title: input.title.trim(),
          eventDate: input.eventDate,
          venue: input.venue?.trim() || undefined,
          stage: input.stage ?? "watching",
          isArchived: false,
          memo: input.memo?.trim() || undefined,
          createdAt: timestamp,
          updatedAt: timestamp
        };
        set((state) => ({ events: [...state.events, created] }));
        return created;
      },
      updateEvent: (eventId, input) => {
        set((state) => ({
          events: state.events.map((event) =>
            event.id === eventId
              ? {
                  ...event,
                  ...input,
                  title: input.title?.trim() ?? event.title,
                  venue:
                    input.venue === undefined ? event.venue : input.venue.trim() || undefined,
                  memo: input.memo === undefined ? event.memo : input.memo.trim() || undefined,
                  updatedAt: now()
                }
              : event
          )
        }));
      },
      deleteEvent: (eventId) => {
        set((state) => ({
          events: state.events.filter((event) => event.id !== eventId)
        }));
      },
      archiveEvent: (eventId) => {
        const timestamp = now();
        set((state) => ({
          events: state.events.map((event) =>
            event.id === eventId
              ? { ...event, isArchived: true, archivedAt: timestamp, updatedAt: timestamp }
              : event
          )
        }));
      },
      restoreEvent: (eventId) => {
        set((state) => ({
          events: state.events.map((event) =>
            event.id === eventId
              ? { ...event, isArchived: false, archivedAt: undefined, updatedAt: now() }
              : event
          )
        }));
      }
    }),
    {
      name: STORAGE_KEYS.events,
      storage: createJSONStorage(() => AsyncStorage)
    }
  )
);

import AsyncStorage from "@react-native-async-storage/async-storage";

import { STORAGE_KEYS } from "@/lib/constants/storage-keys";
import type {
  EntityId,
  Expense,
  ExpenseCategory,
  ExpenseEntryType,
  ISODateString
} from "@/types/domain";
import { generateId } from "@/utils/id";

const { create } = require("zustand") as typeof import("zustand");
const { createJSONStorage, persist } = require("zustand/middleware") as typeof import("zustand/middleware");

type CreateExpenseInput = {
  oshiId: EntityId;
  eventId?: EntityId;
  category: ExpenseCategory;
  entryType: ExpenseEntryType;
  amount: number;
  spentOn: ISODateString;
  note?: string;
};

type UpdateExpenseInput = Partial<Omit<Expense, "id" | "createdAt" | "updatedAt">>;

type ExpenseStore = {
  expenses: Expense[];
  createExpense: (input: CreateExpenseInput) => Expense;
  updateExpense: (expenseId: EntityId, input: UpdateExpenseInput) => void;
  deleteExpense: (expenseId: EntityId) => void;
  deleteExpensesByEventId: (eventId: EntityId) => void;
};

const now = (): string => new Date().toISOString();

export const useExpenseStore = create<ExpenseStore>()(
  persist(
    (set) => ({
      expenses: [],
      createExpense: (input) => {
        const timestamp = now();
        const created: Expense = {
          id: generateId(),
          oshiId: input.oshiId,
          eventId: input.eventId,
          category: input.category,
          entryType: input.entryType,
          amount: input.amount,
          spentOn: input.spentOn,
          note: input.note?.trim() || undefined,
          createdAt: timestamp,
          updatedAt: timestamp
        };
        set((state) => ({ expenses: [...state.expenses, created] }));
        return created;
      },
      updateExpense: (expenseId, input) => {
        set((state) => ({
          expenses: state.expenses.map((expense) =>
            expense.id === expenseId
              ? {
                  ...expense,
                  ...input,
                  note: input.note === undefined ? expense.note : input.note.trim() || undefined,
                  updatedAt: now()
                }
              : expense
          )
        }));
      },
      deleteExpense: (expenseId) => {
        set((state) => ({
          expenses: state.expenses.filter((expense) => expense.id !== expenseId)
        }));
      },
      deleteExpensesByEventId: (eventId) => {
        set((state) => ({
          expenses: state.expenses.filter((expense) => expense.eventId !== eventId)
        }));
      }
    }),
    {
      name: STORAGE_KEYS.expenses,
      storage: createJSONStorage(() => AsyncStorage)
    }
  )
);

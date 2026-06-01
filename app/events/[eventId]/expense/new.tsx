import { router, Stack, useLocalSearchParams } from "expo-router";
import { useMemo, useState } from "react";
import { Alert } from "react-native";

import { ExpenseFormFields } from "@/components/forms/ExpenseFormFields";
import { AppButton } from "@/components/ui/AppButton";
import { EmptyState } from "@/components/ui/EmptyState";
import { ScreenContainer } from "@/components/ui/ScreenContainer";
import { useFormBackGuard } from "@/components/ui/useFormBackGuard";
import { toISODateString } from "@/lib/formatters/date";
import { validateExpenseInput } from "@/lib/validators/expense-validator";
import { useEventStore } from "@/store/event-store";
import { useExpenseStore } from "@/store/expense-store";
import type { ExpenseCategory, ExpenseEntryType } from "@/types/domain";

export default function NewExpenseScreen() {
  const params = useLocalSearchParams<{ eventId: string }>();
  const eventId = params.eventId;
  const events = useEventStore((state) => state.events);
  const createExpense = useExpenseStore((state) => state.createExpense);
  const event = events.find((item) => item.id === eventId);
  const initialSpentOn = useMemo(() => toISODateString(new Date()), []);

  const [amount, setAmount] = useState<number | undefined>(undefined);
  const [category, setCategory] = useState<ExpenseCategory>("ticket");
  const [spentOn, setSpentOn] = useState(initialSpentOn);
  const [entryType, setEntryType] = useState<ExpenseEntryType>("expense");
  const [note, setNote] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);
  const isDirty =
    amount !== undefined ||
    category !== "ticket" ||
    spentOn !== initialSpentOn ||
    entryType !== "expense" ||
    note.trim().length > 0;
  const { allowNextNavigation, handleBack } = useFormBackGuard({
    fallbackHref: event ? `/events/${event.id}` : "/events",
    isDirty
  });

  if (!event) {
    return (
      <ScreenContainer>
        <Stack.Screen
          options={{
            headerLeft: () => (
              <AppButton title="戻る" onPress={handleBack} variant="tertiary" compact />
            )
          }}
        />
        <EmptyState title="イベントが見つかりません" />
      </ScreenContainer>
    );
  }

  const onSubmit = () => {
    if (isSubmitting) {
      return;
    }
    const numericAmount = amount ?? Number.NaN;
    const errors = validateExpenseInput({
      amount: numericAmount,
      category,
      spentOn,
      entryType
    });
    if (errors.length > 0) {
      Alert.alert("入力エラー", errors.join("\n"));
      return;
    }

    setIsSubmitting(true);
    createExpense({
      oshiId: event.oshiId,
      eventId: event.id,
      category,
      entryType,
      amount: numericAmount,
      spentOn,
      note
    });
    allowNextNavigation();
    router.replace(`/events/${event.id}`);
  };

  return (
    <ScreenContainer>
      <Stack.Screen
        options={{
          headerLeft: () => (
            <AppButton title="戻る" onPress={handleBack} variant="tertiary" compact />
          ),
          headerRight: () => (
            <AppButton title="保存" onPress={onSubmit} variant="tertiary" compact disabled={isSubmitting} />
          )
        }}
      />
      <ExpenseFormFields
        amount={amount}
        onChangeAmount={setAmount}
        category={category}
        onChangeCategory={setCategory}
        spentOn={spentOn}
        onChangeSpentOn={setSpentOn}
        entryType={entryType}
        onChangeEntryType={setEntryType}
        note={note}
        onChangeNote={setNote}
      />
    </ScreenContainer>
  );
}

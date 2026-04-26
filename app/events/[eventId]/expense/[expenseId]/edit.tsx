import { router, Stack, useLocalSearchParams } from "expo-router";
import { useState } from "react";
import { Alert } from "react-native";

import { ExpenseFormFields } from "@/components/forms/ExpenseFormFields";
import { AppButton } from "@/components/ui/AppButton";
import { EmptyState } from "@/components/ui/EmptyState";
import { ScreenContainer } from "@/components/ui/ScreenContainer";
import { validateExpenseInput } from "@/lib/validators/expense-validator";
import { useExpenseStore } from "@/store/expense-store";
import type { ExpenseCategory, ExpenseEntryType } from "@/types/domain";

export default function EditExpenseScreen() {
  const params = useLocalSearchParams<{ eventId: string; expenseId: string }>();
  const eventId = params.eventId;
  const expenseId = params.expenseId;
  const expenses = useExpenseStore((state) => state.expenses);
  const updateExpense = useExpenseStore((state) => state.updateExpense);

  const expense = expenses.find((item) => item.id === expenseId && item.eventId === eventId);

  const [amount, setAmount] = useState<number | undefined>(expense?.amount);
  const [category, setCategory] = useState<ExpenseCategory>(expense?.category ?? "ticket");
  const [spentOn, setSpentOn] = useState(expense?.spentOn ?? "");
  const [entryType, setEntryType] = useState<ExpenseEntryType>(expense?.entryType ?? "expense");
  const [note, setNote] = useState(expense?.note ?? "");
  const [isSubmitting, setIsSubmitting] = useState(false);

  if (!expense) {
    return (
      <ScreenContainer>
        <EmptyState title="支出が見つかりません" />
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
    updateExpense(expense.id, {
      category,
      entryType,
      amount: numericAmount,
      spentOn,
      note
    });
    router.replace(`/events/${eventId}`);
  };

  return (
    <ScreenContainer>
      <Stack.Screen
        options={{
          headerRight: () => (
            <AppButton title="更新" onPress={onSubmit} variant="tertiary" compact disabled={isSubmitting} />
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

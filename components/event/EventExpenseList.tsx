import { Pressable, StyleSheet, Text, View } from "react-native";

import { AppButton } from "@/components/ui/AppButton";
import { EmptyState } from "@/components/ui/EmptyState";
import { SectionBlock } from "@/components/ui/SectionBlock";
import { EXPENSE_CATEGORY_LABELS, EXPENSE_ENTRY_TYPE_LABELS } from "@/lib/constants/display-labels";
import { formatCurrency } from "@/lib/formatters/currency";
import { formatDateLabel } from "@/lib/formatters/date";
import { uiColors, uiSpacing, uiTextStyles } from "@/lib/theme/tokens";
import type { EntityId, Expense } from "@/types/domain";

type Props = {
  expenses: Expense[];
  onPressAdd: () => void;
  onPressEdit: (expenseId: EntityId) => void;
  onPressDelete: (expenseId: EntityId) => void;
};

export const EventExpenseList = ({ expenses, onPressAdd, onPressEdit, onPressDelete }: Props) => (
  <SectionBlock
    title={`支出一覧（${expenses.length}件）`}
    subtitle={expenses.length > 0 ? "日付の新しい順" : undefined}
    rightSlot={<AppButton title="追加" onPress={onPressAdd} variant="tertiary" compact />}
    tone="plain"
  >
    {expenses.length === 0 ? (
      <EmptyState
        title="まだ支出はありません"
        description="最初の支出を追加して記録を始めましょう。"
        variant="inline"
      />
    ) : (
      <View style={styles.list}>
        {expenses.map((expense, index) => (
          <View key={expense.id} style={[styles.row, index === expenses.length - 1 && styles.lastRow]}>
            <View style={styles.main}>
              <Text style={styles.title} numberOfLines={1}>
                {EXPENSE_CATEGORY_LABELS[expense.category]} ・ {EXPENSE_ENTRY_TYPE_LABELS[expense.entryType]}
              </Text>
              <Text style={styles.meta} numberOfLines={1}>
                {formatDateLabel(expense.spentOn)}
                {expense.note ? ` ・ ${expense.note}` : ""}
              </Text>
            </View>

            <View style={styles.side}>
              <Text style={styles.amount} numberOfLines={1}>
                {expense.entryType === "refund" ? "-" : ""}
                {formatCurrency(expense.amount)}
              </Text>
              <View style={styles.actions}>
                <Pressable
                  hitSlop={6}
                  onPress={() => onPressEdit(expense.id)}
                  style={({ pressed }) => [styles.actionButton, pressed && styles.actionPressed]}
                >
                  <Text style={styles.editLabel}>編集</Text>
                </Pressable>
                <Pressable
                  hitSlop={6}
                  onPress={() => onPressDelete(expense.id)}
                  style={({ pressed }) => [
                    styles.actionButton,
                    styles.deleteButton,
                    pressed && styles.actionPressed
                  ]}
                >
                  <Text style={styles.deleteLabel}>削除</Text>
                </Pressable>
              </View>
            </View>
          </View>
        ))}
      </View>
    )}
  </SectionBlock>
);

const styles = StyleSheet.create({
  list: {
    borderTopWidth: StyleSheet.hairlineWidth,
    borderBottomWidth: StyleSheet.hairlineWidth,
    borderColor: uiColors.border
  },
  row: {
    borderBottomWidth: StyleSheet.hairlineWidth,
    borderBottomColor: uiColors.border,
    paddingVertical: uiSpacing.md,
    paddingHorizontal: 2,
    flexDirection: "row",
    justifyContent: "space-between",
    gap: uiSpacing.sm
  },
  lastRow: {
    borderBottomWidth: 0
  },
  main: {
    flex: 1,
    gap: 3,
    minWidth: 0
  },
  title: {
    ...uiTextStyles.bodyStrong
  },
  meta: {
    ...uiTextStyles.note,
    color: uiColors.textSubtle
  },
  side: {
    alignItems: "flex-end",
    justifyContent: "space-between",
    gap: uiSpacing.xs
  },
  amount: {
    ...uiTextStyles.bodyStrong,
    fontWeight: "600"
  },
  actions: {
    flexDirection: "row",
    gap: uiSpacing.xs
  },
  actionButton: {
    minHeight: 26,
    borderRadius: 999,
    borderWidth: StyleSheet.hairlineWidth,
    borderColor: uiColors.border,
    backgroundColor: uiColors.surface,
    alignItems: "center",
    justifyContent: "center",
    paddingHorizontal: 9
  },
  deleteButton: {
    backgroundColor: uiColors.dangerSoft,
    borderColor: uiColors.dangerSoft
  },
  actionPressed: {
    opacity: 0.72
  },
  editLabel: {
    ...uiTextStyles.note,
    fontWeight: "500",
    color: uiColors.textSubtle
  },
  deleteLabel: {
    ...uiTextStyles.note,
    fontWeight: "500",
    color: uiColors.dangerText
  }
});

import { StyleSheet, Text, View } from "react-native";

import { SectionBlock } from "@/components/ui/SectionBlock";
import { EXPENSE_CATEGORY_LABELS } from "@/lib/constants/display-labels";
import { formatCurrency } from "@/lib/formatters/currency";
import { uiColors, uiSpacing, uiTextStyles } from "@/lib/theme/tokens";
import type { ExpenseCategory } from "@/types/domain";

type Props = {
  total: number;
  byCategory: Record<ExpenseCategory, number>;
};

export const EventExpenseSummaryCard = ({ total, byCategory }: Props) => (
  <SectionBlock title="支出サマリー" subtitle="カテゴリ別の合計" tone="plain">
    <View style={styles.totalRow}>
      <Text style={styles.totalLabel}>合計</Text>
      <Text style={styles.totalValue}>{formatCurrency(total)}</Text>
    </View>
    <View style={styles.grid}>
      {Object.entries(byCategory).map(([key, value]) => (
        <View style={styles.item} key={key}>
          <Text style={styles.label}>{EXPENSE_CATEGORY_LABELS[key as ExpenseCategory]}</Text>
          <Text style={styles.value}>{formatCurrency(value)}</Text>
        </View>
      ))}
    </View>
  </SectionBlock>
);

const styles = StyleSheet.create({
  totalRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    borderBottomWidth: StyleSheet.hairlineWidth,
    borderBottomColor: uiColors.border,
    paddingBottom: uiSpacing.sm
  },
  grid: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: uiSpacing.sm
  },
  item: {
    flexBasis: "48%",
    flexGrow: 1,
    borderRadius: 10,
    backgroundColor: uiColors.surfaceSoft,
    paddingHorizontal: uiSpacing.sm,
    paddingVertical: uiSpacing.xs,
    gap: 2
  },
  totalLabel: {
    ...uiTextStyles.helper,
    fontWeight: "600"
  },
  totalValue: {
    ...uiTextStyles.bodyStrong
  },
  label: {
    ...uiTextStyles.note
  },
  value: {
    ...uiTextStyles.bodyStrong
  }
});

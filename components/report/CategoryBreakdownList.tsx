import { StyleSheet, Text, View } from "react-native";

import { ReportEmptyNote } from "@/components/report/ReportEmptyNote";
import { ReportSectionList } from "@/components/report/ReportSectionList";
import { EXPENSE_CATEGORY_LABELS } from "@/lib/constants/display-labels";
import { formatCurrency } from "@/lib/formatters/currency";
import { uiColors, uiSpacing, uiTextStyles } from "@/lib/theme/tokens";
import type { ExpenseCategory } from "@/types/domain";

type Item = {
  category: ExpenseCategory;
  total: number;
};

type Props = {
  items: Item[];
};

export const CategoryBreakdownList = ({ items }: Props) => (
  <ReportSectionList title="カテゴリ別内訳">
    {items.length === 0 ? (
      <ReportEmptyNote text="支出を追加すると、カテゴリ別に表示されます。" />
    ) : (
      items.map((item, index) => (
        <View key={item.category} style={[styles.row, index === items.length - 1 && styles.lastRow]}>
          <Text style={styles.label}>{EXPENSE_CATEGORY_LABELS[item.category]}</Text>
          <Text style={styles.value}>{formatCurrency(item.total)}</Text>
        </View>
      ))
    )}
  </ReportSectionList>
);

const styles = StyleSheet.create({
  row: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    borderBottomWidth: StyleSheet.hairlineWidth,
    borderColor: uiColors.border,
    paddingVertical: uiSpacing.sm
  },
  lastRow: {
    borderBottomWidth: 0
  },
  label: {
    ...uiTextStyles.helper
  },
  value: {
    ...uiTextStyles.bodyStrong
  }
});

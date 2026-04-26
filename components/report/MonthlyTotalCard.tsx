import { StyleSheet, Text, View } from "react-native";

import { formatCurrency } from "@/lib/formatters/currency";
import { uiColors, uiRadii, uiSpacing, uiTextStyles } from "@/lib/theme/tokens";

type Props = {
  monthLabel: string;
  total: number;
};

export const MonthlyTotalCard = ({ monthLabel, total }: Props) => (
  <View style={styles.container}>
    <Text style={styles.label}>今月の推し活</Text>
    <Text style={styles.month}>{monthLabel}</Text>
    <Text style={styles.value}>{formatCurrency(total)}</Text>
    <Text style={styles.note} numberOfLines={1}>
      この月の推し活をそっと振り返れます
    </Text>
  </View>
);

const styles = StyleSheet.create({
  container: {
    backgroundColor: uiColors.surfaceSoft,
    borderRadius: uiRadii.card,
    borderWidth: 1,
    borderColor: uiColors.border,
    paddingHorizontal: uiSpacing.lg,
    paddingVertical: uiSpacing.md,
    gap: uiSpacing.xs
  },
  label: {
    ...uiTextStyles.helper,
    fontWeight: "600",
    color: uiColors.textSubtle
  },
  month: {
    ...uiTextStyles.note,
    color: uiColors.textMuted
  },
  value: {
    ...uiTextStyles.metric,
    fontWeight: "600",
    color: uiColors.text
  },
  note: {
    ...uiTextStyles.note,
    color: uiColors.textSubtle
  }
});

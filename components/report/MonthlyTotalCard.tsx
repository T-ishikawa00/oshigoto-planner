import { StyleSheet, Text, View } from "react-native";

import { formatCurrency } from "@/lib/formatters/currency";
import { uiColors, uiSpacing, uiTextStyles } from "@/lib/theme/tokens";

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
    backgroundColor: "transparent",
    borderLeftWidth: 3,
    borderLeftColor: uiColors.accentSoft,
    paddingLeft: uiSpacing.md,
    paddingVertical: uiSpacing.xs,
    gap: 3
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
    ...uiTextStyles.metricHero,
    fontSize: 34,
    lineHeight: 40,
    fontWeight: "600",
    color: uiColors.text
  },
  note: {
    ...uiTextStyles.note,
    color: uiColors.textSubtle
  }
});

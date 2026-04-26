import { StyleSheet, Text, View } from "react-native";

import { uiColors, uiSpacing, uiTextStyles } from "@/lib/theme/tokens";

type MetricItem = {
  label: string;
  value: string;
};

type Props = {
  items: MetricItem[];
};

export const HomeMetricsStrip = ({ items }: Props) => (
  <View style={styles.section}>
    <Text style={styles.title}>今月の記録</Text>
    <View style={styles.strip}>
      {items.map((item, index) => (
        <View key={item.label} style={[styles.metricItem, index > 0 && styles.metricDivider]}>
          <Text style={styles.metricLabel}>{item.label}</Text>
          <Text style={styles.metricValue}>{item.value}</Text>
        </View>
      ))}
    </View>
  </View>
);

const styles = StyleSheet.create({
  section: {
    gap: uiSpacing.xs
  },
  title: {
    ...uiTextStyles.helper,
    color: uiColors.textSubtle,
    fontWeight: "600"
  },
  strip: {
    flexDirection: "row",
    borderTopWidth: StyleSheet.hairlineWidth,
    borderBottomWidth: StyleSheet.hairlineWidth,
    borderColor: uiColors.border
  },
  metricItem: {
    flex: 1,
    alignItems: "flex-start",
    justifyContent: "center",
    gap: 2,
    paddingVertical: uiSpacing.xs,
    paddingHorizontal: uiSpacing.sm
  },
  metricDivider: {
    borderLeftWidth: StyleSheet.hairlineWidth,
    borderLeftColor: uiColors.border
  },
  metricLabel: {
    ...uiTextStyles.note,
    color: uiColors.textMuted
  },
  metricValue: {
    ...uiTextStyles.helper,
    color: uiColors.textSubtle,
    fontWeight: "600"
  }
});

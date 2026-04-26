import { StyleSheet, Text, View } from "react-native";

import { uiColors, uiRadii, uiSpacing, uiTextStyles } from "@/lib/theme/tokens";

const rows = [
  {
    label: "Free",
    text: "基本機能を無料で使えます"
  },
  {
    label: "応援ポイント",
    text: "一時的に特典を使うためのポイントです"
  },
  {
    label: "Premium",
    text: "サブスクで快適に使えます"
  },
  {
    label: "Pro",
    text: "買い切りでずっと使えます"
  }
];

export const BenefitPlanNote = () => (
  <View style={styles.container}>
    <Text style={styles.title}>プランとの関係</Text>
    <View style={styles.rows}>
      {rows.map((row) => (
        <View key={row.label} style={styles.row}>
          <Text style={styles.label}>{row.label}</Text>
          <Text style={styles.text}>{row.text}</Text>
        </View>
      ))}
    </View>
  </View>
);

const styles = StyleSheet.create({
  container: {
    backgroundColor: uiColors.surfaceSoft,
    borderRadius: uiRadii.supportCard,
    paddingHorizontal: uiSpacing.md,
    paddingVertical: uiSpacing.md,
    gap: uiSpacing.sm
  },
  title: {
    ...uiTextStyles.helper,
    color: uiColors.textSubtle,
    fontWeight: "600"
  },
  rows: {
    gap: uiSpacing.xs
  },
  row: {
    flexDirection: "row",
    gap: uiSpacing.sm,
    alignItems: "flex-start"
  },
  label: {
    ...uiTextStyles.note,
    color: uiColors.accentDark,
    fontWeight: "600",
    width: 88
  },
  text: {
    ...uiTextStyles.note,
    color: uiColors.textSubtle,
    flex: 1
  }
});

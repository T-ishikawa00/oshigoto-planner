import { StyleSheet, Text, View } from "react-native";

import { uiColors, uiSpacing, uiTextStyles } from "@/lib/theme/tokens";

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
    backgroundColor: "transparent",
    borderTopWidth: 1,
    borderTopColor: uiColors.border,
    paddingTop: uiSpacing.sm,
    paddingBottom: uiSpacing.xs,
    gap: uiSpacing.xs
  },
  title: {
    ...uiTextStyles.note,
    color: uiColors.textSubtle,
    fontWeight: "600"
  },
  rows: {
    gap: 4
  },
  row: {
    flexDirection: "row",
    gap: uiSpacing.xs,
    alignItems: "flex-start"
  },
  label: {
    ...uiTextStyles.note,
    color: uiColors.accentDark,
    fontWeight: "600",
    width: 86
  },
  text: {
    ...uiTextStyles.note,
    color: uiColors.textSubtle,
    flex: 1
  }
});

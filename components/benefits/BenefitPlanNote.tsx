import { StyleSheet, Text, View } from "react-native";

import { uiColors, uiSpacing, uiTextStyles } from "@/lib/theme/tokens";

const rows = [
  {
    label: "Free",
    text: "基本機能を無料で使えます"
  },
  {
    label: "応援ポイント",
    text: "アプリ内特典用です。現金価値、譲渡、換金はありません"
  },
  {
    label: "Premium",
    text: "月額または年額サブスクで広告を非表示にできます"
  },
  {
    label: "既存Pro",
    text: "既存購入者は復元後も広告非表示の対象です"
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

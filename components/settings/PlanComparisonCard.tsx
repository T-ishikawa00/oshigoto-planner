import { StyleSheet, Text, View } from "react-native";

import { SectionBlock } from "@/components/ui/SectionBlock";
import { uiColors, uiTextStyles } from "@/lib/theme/tokens";

export const PlanComparisonCard = () => (
  <SectionBlock title="プラン比較" subtitle="Premium月額・年額を中心とした表示です" tone="support">
    <View style={styles.header}>
      <Text style={[styles.cell, styles.headCell]}>項目</Text>
      <Text style={[styles.cell, styles.headCell]}>Free</Text>
      <Text style={[styles.cell, styles.headCell]}>Premium</Text>
      <Text style={[styles.cell, styles.headCell]}>既存Pro</Text>
    </View>
    <Row label="広告表示" free="あり" premium="なし" pro="なし" />
    <Row label="推し登録数" free="1名" premium="拡張" pro="拡張" />
    <Row label="イベント数" free="10件" premium="拡張" pro="拡張" />
    <Row label="購入状態" free="未購入" premium="月額/年額" pro="復元対象" />
  </SectionBlock>
);

const Row = ({
  label,
  free,
  premium,
  pro
}: {
  label: string;
  free: string;
  premium: string;
  pro: string;
}) => (
  <View style={styles.row}>
    <Text style={styles.cell}>{label}</Text>
    <Text style={styles.cell}>{free}</Text>
    <Text style={styles.cell}>{premium}</Text>
    <Text style={styles.cell}>{pro}</Text>
  </View>
);

const styles = StyleSheet.create({
  header: {
    flexDirection: "row",
    borderBottomWidth: 1,
    borderColor: uiColors.border,
    paddingBottom: 6
  },
  row: {
    flexDirection: "row"
  },
  cell: {
    flex: 1,
    ...uiTextStyles.note,
    color: uiColors.textSubtle
  },
  headCell: {
    ...uiTextStyles.note,
    fontWeight: "700",
    color: uiColors.text
  }
});

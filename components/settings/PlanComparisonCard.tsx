import { StyleSheet, Text, View } from "react-native";

import { SectionBlock } from "@/components/ui/SectionBlock";
import { uiColors, uiTextStyles } from "@/lib/theme/tokens";

export const PlanComparisonCard = () => (
  <SectionBlock title="プラン比較" subtitle="現行仕様に基づく表示です" tone="support">
    <View style={styles.header}>
      <Text style={[styles.cell, styles.headCell]}>項目</Text>
      <Text style={[styles.cell, styles.headCell]}>Free</Text>
      <Text style={[styles.cell, styles.headCell]}>Pro</Text>
      <Text style={[styles.cell, styles.headCell]}>Premium</Text>
    </View>
    <Row label="広告表示" free="あり" pro="なし" premium="なし" />
    <Row label="推し登録数" free="1名" pro="無制限" premium="無制限" />
    <Row label="イベント数" free="10件" pro="無制限" premium="無制限" />
    <Row label="購入状態" free="未購入" pro="買い切り" premium="サブスク状態" />
  </SectionBlock>
);

const Row = ({
  label,
  free,
  pro,
  premium
}: {
  label: string;
  free: string;
  pro: string;
  premium: string;
}) => (
  <View style={styles.row}>
    <Text style={styles.cell}>{label}</Text>
    <Text style={styles.cell}>{free}</Text>
    <Text style={styles.cell}>{pro}</Text>
    <Text style={styles.cell}>{premium}</Text>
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

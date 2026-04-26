import { StyleSheet, Text, View } from "react-native";

import { uiColors, uiSpacing, uiTextStyles } from "@/lib/theme/tokens";

type Props = {
  balance: number;
};

export const BenefitBalanceCard = ({ balance }: Props) => (
  <View style={styles.container}>
    <Text style={styles.label}>応援ポイント</Text>
    <Text style={styles.balance}>{balance}pt</Text>
    <Text style={styles.description}>特典に使えるポイントです</Text>
  </View>
);

const styles = StyleSheet.create({
  container: {
    alignItems: "center",
    backgroundColor: "transparent",
    paddingHorizontal: uiSpacing.heroPadding,
    paddingTop: uiSpacing.sm,
    paddingBottom: uiSpacing.xs,
    gap: 4
  },
  label: {
    ...uiTextStyles.helper,
    color: uiColors.textSubtle,
    fontWeight: "600"
  },
  balance: {
    ...uiTextStyles.metricHero,
    fontSize: 36,
    lineHeight: 42,
    color: uiColors.text
  },
  description: {
    ...uiTextStyles.note,
    color: uiColors.textSubtle
  }
});

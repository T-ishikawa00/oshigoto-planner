import { StyleSheet, Text, View } from "react-native";

import { uiColors, uiRadii, uiSpacing, uiTextStyles } from "@/lib/theme/tokens";

type Props = {
  balance: number;
};

export const BenefitBalanceCard = ({ balance }: Props) => (
  <View style={styles.container}>
    <Text style={styles.label}>応援ポイント</Text>
    <Text style={styles.balance}>{balance}pt</Text>
    <Text style={styles.description}>アプリ内の特典に使えるポイントです</Text>
  </View>
);

const styles = StyleSheet.create({
  container: {
    backgroundColor: uiColors.surface,
    borderWidth: 1,
    borderColor: uiColors.borderStrong,
    borderRadius: uiRadii.heroCard,
    paddingHorizontal: uiSpacing.heroPadding,
    paddingVertical: uiSpacing.cardPadding,
    gap: uiSpacing.xs
  },
  label: {
    ...uiTextStyles.helper,
    color: uiColors.textSubtle,
    fontWeight: "600"
  },
  balance: {
    ...uiTextStyles.metricHero,
    color: uiColors.text
  },
  description: {
    ...uiTextStyles.helper,
    color: uiColors.textSubtle
  }
});

import { StyleSheet, Text, View } from "react-native";

import { AppButton } from "@/components/ui/AppButton";
import { uiColors, uiRadii, uiSpacing, uiTextStyles } from "@/lib/theme/tokens";

type Props = {
  title: string;
  actionLabel: string;
  onPressAction: () => void;
};

export const FirstStepGuideCard = ({ title, actionLabel, onPressAction }: Props) => (
  <View style={styles.container}>
    <Text style={styles.label}>最初の一歩</Text>
    <Text style={styles.title}>{title}</Text>
    <View style={styles.actionRow}>
      <AppButton title={actionLabel} onPress={onPressAction} compact />
    </View>
  </View>
);

const styles = StyleSheet.create({
  container: {
    borderWidth: 1,
    borderColor: uiColors.border,
    borderRadius: uiRadii.card,
    backgroundColor: uiColors.surfaceSoft,
    paddingHorizontal: uiSpacing.md,
    paddingVertical: uiSpacing.md,
    gap: uiSpacing.xs
  },
  label: {
    ...uiTextStyles.note,
    color: uiColors.textSubtle,
    fontWeight: "600"
  },
  title: {
    ...uiTextStyles.bodyStrong,
    fontSize: 15
  },
  actionRow: {
    marginTop: 2,
    flexDirection: "row"
  }
});

import { StyleSheet, Text, View } from "react-native";

import { uiColors, uiRadii, uiSpacing, uiTextStyles } from "@/lib/theme/tokens";

type Props = {
  title: string;
  description?: string;
  variant?: "card" | "inline";
};

export const EmptyState = ({ title, description, variant = "card" }: Props) => (
  <View style={[styles.container, variant === "inline" && styles.inlineContainer]}>
    <Text style={[styles.title, variant === "inline" && styles.inlineTitle]}>{title}</Text>
    {description ? (
      <Text style={[styles.description, variant === "inline" && styles.inlineDescription]}>
        {description}
      </Text>
    ) : null}
  </View>
);

const styles = StyleSheet.create({
  container: {
    borderRadius: uiRadii.supportCard,
    borderWidth: 1,
    borderColor: uiColors.border,
    backgroundColor: uiColors.surfaceSoft,
    paddingHorizontal: uiSpacing.lg,
    paddingVertical: uiSpacing.lg,
    gap: uiSpacing.sm,
    alignItems: "flex-start"
  },
  title: {
    ...uiTextStyles.bodyStrong
  },
  description: {
    ...uiTextStyles.helper,
    color: uiColors.textSubtle
  },
  inlineContainer: {
    borderWidth: 0,
    borderRadius: 0,
    backgroundColor: "transparent",
    paddingHorizontal: 0,
    paddingVertical: uiSpacing.xs,
    gap: 2
  },
  inlineTitle: {
    ...uiTextStyles.helper,
    fontWeight: "600"
  },
  inlineDescription: {
    ...uiTextStyles.note
  }
});

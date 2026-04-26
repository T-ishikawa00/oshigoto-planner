import { StyleSheet, Text, View } from "react-native";

import { uiColors, uiRadii, uiTextStyles } from "@/lib/theme/tokens";

type Props = {
  heading: string;
  primary: string;
  note: string;
  isPrimaryCompact?: boolean;
};

export const HomeHeroSummary = ({
  heading,
  primary,
  note,
  isPrimaryCompact = false
}: Props) => (
  <View style={styles.container}>
    <Text style={styles.heading}>{heading}</Text>
    <Text
      style={[styles.primary, isPrimaryCompact && styles.primaryCompact]}
      numberOfLines={1}
    >
      {primary}
    </Text>
    <Text style={styles.note} numberOfLines={1}>
      {note}
    </Text>
  </View>
);

const styles = StyleSheet.create({
  container: {
    backgroundColor: uiColors.surface,
    borderWidth: 1,
    borderColor: uiColors.border,
    borderRadius: uiRadii.heroCard,
    paddingHorizontal: 20,
    paddingVertical: 18,
    gap: 4
  },
  heading: {
    ...uiTextStyles.helper,
    fontWeight: "600",
    color: uiColors.textSubtle
  },
  primary: {
    ...uiTextStyles.metric,
    fontWeight: "600",
    color: uiColors.text
  },
  primaryCompact: {
    fontSize: 21,
    lineHeight: 26
  },
  note: {
    ...uiTextStyles.note,
    color: uiColors.textSubtle
  }
});

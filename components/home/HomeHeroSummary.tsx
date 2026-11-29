import Ionicons from "@expo/vector-icons/Ionicons";
import { StyleSheet, Text, View } from "react-native";

import { uiColors, uiRadii, uiSpacing, uiTextStyles } from "@/lib/theme/tokens";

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
    <View style={styles.header}>
      <View style={styles.iconWrap}>
        <Ionicons name="calendar-outline" size={18} color={uiColors.accentDark} />
      </View>
      <Text style={styles.heading}>{heading}</Text>
    </View>
    <View style={styles.body}>
      <Text
        style={[styles.primary, isPrimaryCompact && styles.primaryCompact]}
        numberOfLines={1}
        maxFontSizeMultiplier={1.1}
      >
        {primary}
      </Text>
      <Text style={styles.note} numberOfLines={2}>
        {note}
      </Text>
    </View>
  </View>
);

const styles = StyleSheet.create({
  container: {
    borderWidth: 1,
    borderColor: uiColors.border,
    borderRadius: uiRadii.cardLarge,
    backgroundColor: uiColors.surface,
    paddingHorizontal: uiSpacing.lg,
    paddingVertical: uiSpacing.lg,
    gap: uiSpacing.md
  },
  header: {
    flexDirection: "row",
    alignItems: "center",
    gap: uiSpacing.sm
  },
  iconWrap: {
    width: 34,
    height: 34,
    borderRadius: uiRadii.pill,
    alignItems: "center",
    justifyContent: "center",
    backgroundColor: uiColors.accentSoft
  },
  heading: {
    ...uiTextStyles.cardTitle,
    color: uiColors.text
  },
  body: {
    gap: 4
  },
  primary: {
    fontSize: 22,
    lineHeight: 29,
    fontWeight: "700",
    color: uiColors.text
  },
  primaryCompact: {
    fontSize: 22,
    lineHeight: 29,
    fontWeight: "700"
  },
  note: {
    ...uiTextStyles.note,
    color: uiColors.textSubtle
  }
});

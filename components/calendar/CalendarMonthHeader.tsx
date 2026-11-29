import Ionicons from "@expo/vector-icons/Ionicons";
import { Pressable, StyleSheet, Text, View } from "react-native";

import { uiColors, uiRadii, uiSpacing, uiTextStyles } from "@/lib/theme/tokens";

type Props = {
  monthLabel: string;
  onPressPrev: () => void;
  onPressNext: () => void;
};

export const CalendarMonthHeader = ({ monthLabel, onPressPrev, onPressNext }: Props) => (
  <View style={styles.container}>
    <Pressable style={({ pressed }) => [styles.iconButton, pressed && styles.pressed]} onPress={onPressPrev}>
      <Ionicons name="chevron-back" size={18} color={uiColors.textSubtle} />
    </Pressable>
    <Text style={styles.monthLabel}>{monthLabel}</Text>
    <Pressable style={({ pressed }) => [styles.iconButton, pressed && styles.pressed]} onPress={onPressNext}>
      <Ionicons name="chevron-forward" size={18} color={uiColors.textSubtle} />
    </Pressable>
  </View>
);

const styles = StyleSheet.create({
  container: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    gap: uiSpacing.sm
  },
  monthLabel: {
    ...uiTextStyles.sectionTitle,
    fontSize: 18,
    lineHeight: 24
  },
  iconButton: {
    width: 32,
    height: 32,
    borderRadius: uiRadii.pill,
    borderWidth: StyleSheet.hairlineWidth,
    borderColor: uiColors.border,
    alignItems: "center",
    justifyContent: "center",
    backgroundColor: uiColors.surface
  },
  pressed: {
    backgroundColor: uiColors.surfaceSoft
  }
});

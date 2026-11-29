import Ionicons from "@expo/vector-icons/Ionicons";
import { type ComponentProps } from "react";
import { Pressable, StyleSheet, Text, View } from "react-native";

import { uiColors, uiRadii, uiSpacing, uiTextStyles } from "@/lib/theme/tokens";

type Props = {
  onAddEvent: () => void;
  onAddExpense: () => void;
  onAddGoods: () => void;
  primaryAction?: "event" | null;
};

export const HomeQuickActions = ({
  onAddEvent,
  onAddExpense,
  onAddGoods,
  primaryAction = "event"
}: Props) => (
  <View style={styles.section}>
    <Text style={styles.title}>すぐ記録する</Text>
    <View style={styles.actions}>
      <ActionChip
        icon="calendar-outline"
        label="イベント"
        onPress={onAddEvent}
        variant={primaryAction === "event" ? "primary" : "secondary"}
      />
      <ActionChip icon="wallet-outline" label="支出" onPress={onAddExpense} />
      <ActionChip icon="bag-outline" label="グッズ" onPress={onAddGoods} />
    </View>
  </View>
);

type ActionChipProps = {
  icon: ComponentProps<typeof Ionicons>["name"];
  label: string;
  onPress: () => void;
  variant?: "primary" | "secondary";
};

const ActionChip = ({ icon, label, onPress, variant = "secondary" }: ActionChipProps) => (
  <Pressable
    style={({ pressed }) => [
      styles.chip,
      variant === "primary" ? styles.primaryChip : styles.secondaryChip,
      pressed && (variant === "primary" ? styles.primaryChipPressed : styles.secondaryChipPressed)
    ]}
    onPress={onPress}
  >
    <Ionicons name={icon} size={15} color={variant === "primary" ? uiColors.textOnAccent : uiColors.textSubtle} />
    <Text style={[styles.chipLabel, variant === "primary" && styles.primaryChipLabel]}>{label}</Text>
  </Pressable>
);

const styles = StyleSheet.create({
  section: {
    gap: uiSpacing.xs
  },
  title: {
    ...uiTextStyles.helper,
    color: uiColors.textSubtle,
    fontWeight: "600"
  },
  actions: {
    flexDirection: "row",
    gap: uiSpacing.xs
  },
  chip: {
    flex: 1,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 6,
    minHeight: 48,
    borderRadius: uiRadii.button,
    paddingHorizontal: uiSpacing.sm
  },
  primaryChip: {
    borderWidth: 1,
    borderColor: uiColors.accent,
    backgroundColor: uiColors.accent
  },
  secondaryChip: {
    borderWidth: 1,
    borderColor: uiColors.border,
    backgroundColor: uiColors.surface
  },
  chipLabel: {
    ...uiTextStyles.helper,
    color: uiColors.text,
    fontWeight: "600"
  },
  primaryChipLabel: {
    color: uiColors.textOnAccent
  },
  primaryChipPressed: {
    backgroundColor: uiColors.accentPressed,
    borderColor: uiColors.accentPressed
  },
  secondaryChipPressed: {
    backgroundColor: uiColors.surfaceSoft
  }
});

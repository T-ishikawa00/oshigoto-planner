import { Pressable, StyleSheet, Text, type TextStyle, type ViewStyle } from "react-native";

import { uiColors, uiRadii, uiSpacing, uiTypeScale } from "@/lib/theme/tokens";

type Variant = "primary" | "secondary" | "danger" | "ghost" | "tertiary";

type Props = {
  title: string;
  onPress: () => void;
  variant?: Variant;
  compact?: boolean;
  disabled?: boolean;
  fullWidth?: boolean;
};

const variantStyles: Record<Variant, { container: ViewStyle; text: TextStyle }> = {
  primary: {
    container: { backgroundColor: uiColors.accent, borderColor: uiColors.accent },
    text: { color: uiColors.textOnAccent }
  },
  secondary: {
    container: { backgroundColor: uiColors.surface, borderColor: uiColors.border },
    text: { color: uiColors.text }
  },
  danger: {
    container: { backgroundColor: uiColors.dangerSoft, borderColor: "#EFCED7" },
    text: { color: uiColors.dangerText }
  },
  ghost: {
    container: { backgroundColor: "transparent", borderColor: "transparent" },
    text: { color: uiColors.textSubtle }
  },
  tertiary: {
    container: { backgroundColor: "transparent", borderColor: "transparent" },
    text: { color: uiColors.textSubtle }
  }
};

const pressedStyles: Record<Variant, ViewStyle> = {
  primary: { backgroundColor: uiColors.accentPressed, borderColor: uiColors.accentPressed },
  secondary: { backgroundColor: uiColors.surfaceSoft },
  danger: { opacity: 0.86 },
  ghost: { backgroundColor: uiColors.surfaceSoft },
  tertiary: { backgroundColor: uiColors.surfaceSoft }
};

export const AppButton = ({
  title,
  onPress,
  variant = "primary",
  compact = false,
  disabled = false,
  fullWidth = false
}: Props) => (
  <Pressable
    onPress={onPress}
    disabled={disabled}
    style={({ pressed }) => [
      styles.base,
      compact ? styles.compact : styles.default,
      fullWidth && styles.fullWidth,
      variantStyles[variant].container,
      disabled && styles.disabled,
      pressed && !disabled && pressedStyles[variant],
      pressed && !disabled && styles.pressed
    ]}
  >
    <Text style={[styles.text, variantStyles[variant].text]}>{title}</Text>
  </Pressable>
);

const styles = StyleSheet.create({
  base: {
    borderWidth: 1,
    borderRadius: uiRadii.button,
    alignItems: "center",
    justifyContent: "center",
    minHeight: 38
  },
  default: {
    paddingHorizontal: uiSpacing.md,
    paddingVertical: uiSpacing.xs
  },
  compact: {
    minHeight: 32,
    paddingHorizontal: uiSpacing.md,
    paddingVertical: 4
  },
  fullWidth: {
    alignSelf: "stretch"
  },
  text: {
    fontSize: uiTypeScale.helper,
    fontWeight: "600",
    letterSpacing: 0
  },
  disabled: {
    opacity: 0.42
  },
  pressed: {
    opacity: 0.78
  }
});

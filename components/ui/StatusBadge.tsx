import { StyleSheet, Text, View } from "react-native";

import { uiColors, uiRadii, uiTypeScale } from "@/lib/theme/tokens";

type Props = {
  label: string;
  tone?: "neutral" | "accent" | "success" | "warning" | "danger";
};

const toneStyles = {
  neutral: { bg: uiColors.surfaceSoft, fg: uiColors.textSubtle, border: uiColors.border },
  accent: { bg: uiColors.accentSoft, fg: uiColors.accentDark, border: uiColors.accentSoft2 },
  success: { bg: uiColors.successSoft, fg: uiColors.success, border: "#D4E6DA" },
  warning: { bg: uiColors.warningSoft, fg: uiColors.warning, border: "#F0DDBE" },
  danger: { bg: uiColors.dangerSoft, fg: uiColors.dangerText, border: "#EFCED7" }
} as const;

export const StatusBadge = ({ label, tone = "neutral" }: Props) => (
  <View
    style={[
      styles.container,
      {
        backgroundColor: toneStyles[tone].bg,
        borderColor: toneStyles[tone].border
      }
    ]}
  >
    <Text style={[styles.label, { color: toneStyles[tone].fg }]}>{label}</Text>
  </View>
);

const styles = StyleSheet.create({
  container: {
    borderRadius: uiRadii.pill,
    borderWidth: 1,
    paddingHorizontal: 8,
    paddingVertical: 3
  },
  label: {
    fontSize: uiTypeScale.note,
    fontWeight: "500",
    letterSpacing: 0
  }
});

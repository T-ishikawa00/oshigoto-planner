import { type PropsWithChildren, type ReactNode } from "react";
import { StyleSheet, Text, View } from "react-native";

import { uiColors, uiRadii, uiSpacing, uiTextStyles } from "@/lib/theme/tokens";

type SectionTone = "hero" | "standard" | "support" | "plain";

type Props = PropsWithChildren<{
  title: string;
  rightSlot?: ReactNode;
  tone?: SectionTone;
  subtitle?: string;
}>;

const toneStyles = {
  hero: {
    borderWidth: 1,
    backgroundColor: uiColors.surface,
    borderColor: uiColors.borderStrong,
    borderRadius: uiRadii.heroCard,
    paddingHorizontal: uiSpacing.heroPadding,
    paddingVertical: uiSpacing.cardPadding,
    gap: uiSpacing.md
  },
  standard: {
    borderWidth: 1,
    backgroundColor: uiColors.surface,
    borderColor: uiColors.border,
    borderRadius: uiRadii.card,
    paddingHorizontal: uiSpacing.lg,
    paddingVertical: uiSpacing.lg,
    gap: uiSpacing.md
  },
  support: {
    borderWidth: 0,
    backgroundColor: uiColors.surfaceSoft,
    borderColor: "transparent",
    borderRadius: uiRadii.supportCard,
    paddingHorizontal: uiSpacing.md,
    paddingVertical: uiSpacing.md,
    gap: uiSpacing.sm
  },
  plain: {
    borderWidth: 0,
    backgroundColor: "transparent",
    borderColor: "transparent",
    borderRadius: 0,
    paddingHorizontal: 0,
    paddingVertical: 0,
    gap: uiSpacing.sm
  }
} as const;

export const SectionBlock = ({
  title,
  rightSlot,
  tone = "standard",
  subtitle,
  children
}: Props) => (
  <View style={[styles.container, toneStyles[tone]]}>
    <View style={styles.header}>
      <Text style={styles.title}>{title}</Text>
      {rightSlot}
    </View>
    {subtitle ? <Text style={styles.subtitle}>{subtitle}</Text> : null}
    {children}
  </View>
);

const styles = StyleSheet.create({
  container: {},
  header: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "flex-start",
    gap: uiSpacing.sm
  },
  title: {
    ...uiTextStyles.helper,
    color: uiColors.textSubtle,
    fontWeight: "600",
    flex: 1,
    letterSpacing: 0
  },
  subtitle: {
    ...uiTextStyles.helper,
    color: uiColors.textSubtle
  }
});

import { type PropsWithChildren } from "react";
import { StyleSheet, Text, View } from "react-native";

import { uiColors, uiSpacing, uiTextStyles } from "@/lib/theme/tokens";

type Props = PropsWithChildren<{
  title: string;
  titleTone?: "normal" | "subtle";
}>;

export const ReportSectionList = ({ title, titleTone = "normal", children }: Props) => (
  <View style={styles.section}>
    <Text style={[styles.title, titleTone === "subtle" && styles.subtleTitle]}>{title}</Text>
    <View style={styles.list}>{children}</View>
  </View>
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
  subtleTitle: {
    color: uiColors.textMuted
  },
  list: {
    borderTopWidth: StyleSheet.hairlineWidth,
    borderBottomWidth: StyleSheet.hairlineWidth,
    borderColor: uiColors.border,
    paddingHorizontal: uiSpacing.xs,
    backgroundColor: uiColors.surface
  }
});


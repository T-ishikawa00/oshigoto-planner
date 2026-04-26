import { type PropsWithChildren } from "react";
import { StyleSheet, Text, View } from "react-native";

import { uiColors, uiSpacing, uiTextStyles } from "@/lib/theme/tokens";

type Props = PropsWithChildren<{
  title: string;
}>;

export const SettingsSectionList = ({ title, children }: Props) => (
  <View style={styles.section}>
    <Text style={styles.title}>{title}</Text>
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
  list: {
    paddingHorizontal: uiSpacing.xs,
    borderTopWidth: StyleSheet.hairlineWidth,
    borderTopColor: uiColors.border,
    borderBottomWidth: StyleSheet.hairlineWidth,
    borderBottomColor: uiColors.border,
    backgroundColor: uiColors.surface
  }
});


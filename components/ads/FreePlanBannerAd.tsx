import { StyleSheet, Text, View } from "react-native";

import { uiColors, uiSpacing, uiTextStyles } from "@/lib/theme/tokens";

export const FreePlanBannerAd = () => (
  <View style={styles.container}>
    <Text style={styles.title}>広告表示（テスト）</Text>
    <Text style={styles.description}>Pro / Premium で非表示にできます</Text>
  </View>
);

const styles = StyleSheet.create({
  container: {
    borderTopWidth: 1,
    borderTopColor: uiColors.border,
    paddingHorizontal: 0,
    paddingVertical: uiSpacing.sm,
    gap: 2
  },
  title: {
    ...uiTextStyles.note,
    fontWeight: "500",
    color: uiColors.textMuted
  },
  description: {
    ...uiTextStyles.note,
    color: uiColors.textMuted
  }
});

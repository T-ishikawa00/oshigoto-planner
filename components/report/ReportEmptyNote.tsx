import { StyleSheet, Text, View } from "react-native";

import { uiColors, uiSpacing, uiTextStyles } from "@/lib/theme/tokens";

type Props = {
  text: string;
};

export const ReportEmptyNote = ({ text }: Props) => (
  <View style={styles.container}>
    <Text style={styles.text}>{text}</Text>
  </View>
);

const styles = StyleSheet.create({
  container: {
    paddingVertical: uiSpacing.sm
  },
  text: {
    ...uiTextStyles.note,
    color: uiColors.textMuted
  }
});

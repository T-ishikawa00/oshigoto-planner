import { StyleSheet, Text, View } from "react-native";

import { uiColors, uiRadii, uiTypeScale } from "@/lib/theme/tokens";

type Props = {
  label: string;
};

export const Badge = ({ label }: Props) => (
  <View style={styles.container}>
    <Text style={styles.label}>{label}</Text>
  </View>
);

const styles = StyleSheet.create({
  container: {
    borderRadius: uiRadii.pill,
    borderWidth: 1,
    borderColor: uiColors.border,
    paddingHorizontal: 10,
    paddingVertical: 4,
    backgroundColor: uiColors.surface
  },
  label: {
    fontSize: uiTypeScale.note,
    fontWeight: "600",
    color: uiColors.textSubtle
  }
});

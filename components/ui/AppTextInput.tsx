import { StyleSheet, Text, TextInput, View } from "react-native";

import { uiColors, uiRadii, uiSpacing, uiTextStyles } from "@/lib/theme/tokens";

type Props = {
  label: string;
  value: string;
  onChangeText: (value: string) => void;
  placeholder?: string;
  multiline?: boolean;
  keyboardType?: "default" | "numeric";
};

export const AppTextInput = ({
  label,
  value,
  onChangeText,
  placeholder,
  multiline = false,
  keyboardType = "default"
}: Props) => (
  <View style={styles.wrapper}>
    <Text style={styles.label}>{label}</Text>
    <TextInput
      style={[styles.input, multiline && styles.multiline]}
      value={value}
      onChangeText={onChangeText}
      placeholder={placeholder}
      placeholderTextColor={uiColors.textMuted}
      multiline={multiline}
      textAlignVertical={multiline ? "top" : "center"}
      keyboardType={keyboardType}
    />
  </View>
);

const styles = StyleSheet.create({
  wrapper: {
    gap: 6
  },
  label: {
    ...uiTextStyles.helper,
    fontWeight: "600",
    color: uiColors.textSubtle
  },
  input: {
    borderWidth: 1,
    borderColor: uiColors.border,
    borderRadius: uiRadii.button,
    paddingHorizontal: uiSpacing.md,
    paddingVertical: uiSpacing.sm,
    backgroundColor: uiColors.surfaceSoft,
    color: uiColors.text,
    fontSize: uiTextStyles.body.fontSize
  },
  multiline: {
    minHeight: 110
  }
});

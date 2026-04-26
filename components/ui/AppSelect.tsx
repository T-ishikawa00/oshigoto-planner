import { StyleSheet, Text, View } from "react-native";

import { AppButton } from "@/components/ui/AppButton";
import { uiColors, uiTextStyles } from "@/lib/theme/tokens";

type SelectOption<T extends string> = {
  label: string;
  value: T;
};

type Props<T extends string> = {
  label: string;
  value: T;
  options: SelectOption<T>[];
  onChange: (value: T) => void;
};

export const AppSelect = <T extends string>({
  label,
  value,
  options,
  onChange
}: Props<T>) => (
  <View style={styles.wrapper}>
    <Text style={styles.label}>{label}</Text>
    <View style={styles.row}>
      {options.map((option) => (
        <AppButton
          key={option.value}
          title={option.label}
          onPress={() => onChange(option.value)}
          variant={option.value === value ? "secondary" : "ghost"}
          compact
        />
      ))}
    </View>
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
  row: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: 8
  }
});

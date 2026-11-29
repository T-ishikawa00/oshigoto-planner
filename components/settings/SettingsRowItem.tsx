import Ionicons from "@expo/vector-icons/Ionicons";
import { type ComponentProps } from "react";
import { Pressable, StyleSheet, Text, View } from "react-native";

import { uiColors, uiSpacing, uiTextStyles } from "@/lib/theme/tokens";

type IconName = ComponentProps<typeof Ionicons>["name"];

type Props = {
  icon: IconName;
  label: string;
  value?: string;
  note?: string;
  onPress?: () => void;
  isLast?: boolean;
};

export const SettingsRowItem = ({ icon, label, value, note, onPress, isLast = false }: Props) => {
  const rowStyle = [styles.row, isLast && styles.lastRow];
  const content = (
    <View style={styles.inner}>
      <View style={styles.left}>
        <Ionicons name={icon} size={20} color={uiColors.textSubtle} />
        <View style={styles.copy}>
          <Text style={styles.label}>{label}</Text>
          {note ? (
            <Text style={styles.note} numberOfLines={1}>
              {note}
            </Text>
          ) : null}
        </View>
      </View>
      <View style={styles.right}>
        {value ? <Text style={styles.value}>{value}</Text> : null}
        {onPress ? <Ionicons name="chevron-forward" size={16} color={uiColors.textMuted} /> : null}
      </View>
    </View>
  );

  if (onPress) {
    return (
      <Pressable style={({ pressed }) => [rowStyle, pressed && styles.pressed]} onPress={onPress}>
        {content}
      </Pressable>
    );
  }

  return <View style={rowStyle}>{content}</View>;
};

const styles = StyleSheet.create({
  row: {
    borderBottomWidth: StyleSheet.hairlineWidth,
    borderBottomColor: uiColors.border
  },
  lastRow: {
    borderBottomWidth: 0
  },
  inner: {
    minHeight: 56,
    paddingVertical: uiSpacing.sm,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    gap: uiSpacing.md
  },
  left: {
    flex: 1,
    flexDirection: "row",
    alignItems: "center",
    gap: uiSpacing.sm
  },
  copy: {
    flex: 1,
    gap: 2
  },
  label: {
    ...uiTextStyles.body,
    fontSize: 15,
    lineHeight: 21
  },
  note: {
    ...uiTextStyles.note,
    color: uiColors.textMuted
  },
  right: {
    flexDirection: "row",
    alignItems: "center",
    gap: uiSpacing.xs
  },
  value: {
    ...uiTextStyles.helper,
    color: uiColors.textSubtle,
    fontWeight: "500"
  },
  pressed: {
    backgroundColor: uiColors.surfaceSoft
  }
});

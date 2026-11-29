import Ionicons from "@expo/vector-icons/Ionicons";
import { Pressable, StyleSheet, Text, View } from "react-native";

import { uiColors, uiRadii, uiSpacing, uiTextStyles } from "@/lib/theme/tokens";

type Props = {
  title: string;
  subtitle?: string;
  value?: string;
  onPress?: () => void;
  isLast?: boolean;
};

export const CalendarDayRow = ({ title, subtitle, value, onPress, isLast = false }: Props) => {
  const content = (
    <View style={[styles.row, isLast && styles.lastRow]}>
      <View style={styles.main}>
        <Text style={styles.title} numberOfLines={1}>
          {title}
        </Text>
        {subtitle ? (
          <Text style={styles.subtitle} numberOfLines={1}>
            {subtitle}
          </Text>
        ) : null}
      </View>
      <View style={styles.side}>
        {value ? (
          <Text style={styles.value} numberOfLines={1}>
            {value}
          </Text>
        ) : null}
        {onPress ? <Ionicons name="chevron-forward" size={15} color={uiColors.textMuted} /> : null}
      </View>
    </View>
  );

  if (!onPress) {
    return content;
  }

  return (
    <Pressable style={({ pressed }) => [pressed && styles.pressed]} onPress={onPress}>
      {content}
    </Pressable>
  );
};

const styles = StyleSheet.create({
  row: {
    minHeight: 54,
    paddingVertical: uiSpacing.sm,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    gap: uiSpacing.md,
    borderBottomWidth: StyleSheet.hairlineWidth,
    borderBottomColor: uiColors.border
  },
  lastRow: {
    borderBottomWidth: 0
  },
  main: {
    flex: 1,
    gap: 2
  },
  title: {
    ...uiTextStyles.body,
    fontSize: 15,
    lineHeight: 20
  },
  subtitle: {
    ...uiTextStyles.note,
    color: uiColors.textMuted
  },
  side: {
    flexDirection: "row",
    alignItems: "center",
    gap: 5,
    maxWidth: 112,
    flexShrink: 0
  },
  value: {
    ...uiTextStyles.helper,
    fontWeight: "600",
    color: uiColors.textSubtle
  },
  pressed: {
    backgroundColor: uiColors.surfaceSoft,
    borderRadius: uiRadii.button
  }
});

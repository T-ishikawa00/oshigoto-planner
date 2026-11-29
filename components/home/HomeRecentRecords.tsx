import Ionicons from "@expo/vector-icons/Ionicons";
import { type ComponentProps } from "react";
import { Pressable, StyleSheet, Text, View } from "react-native";

import { uiColors, uiRadii, uiSpacing, uiTextStyles } from "@/lib/theme/tokens";

export type HomeRecentRecordItem = {
  id: string;
  icon: ComponentProps<typeof Ionicons>["name"];
  title: string;
  meta: string;
  value?: string;
  onPress?: () => void;
};

type Props = {
  items: HomeRecentRecordItem[];
  emptyTitle: string;
  emptyDescription: string;
};

export const HomeRecentRecords = ({ items, emptyTitle, emptyDescription }: Props) => (
  <View style={styles.section}>
    <Text style={styles.title}>直近の記録</Text>

    {items.length === 0 ? (
      <View style={styles.emptyCard}>
        <View style={styles.emptyIconWrap}>
          <Ionicons name="archive-outline" size={28} color={uiColors.textMuted} />
        </View>
        <Text style={styles.emptyTitle}>{emptyTitle}</Text>
        <Text style={styles.emptyText}>{emptyDescription}</Text>
      </View>
    ) : (
      <View style={styles.listCard}>
        {items.map((item, index) => {
          const content = (
            <View style={[styles.row, index === items.length - 1 && styles.lastRow]}>
              <View style={styles.iconWrap}>
                <Ionicons name={item.icon} size={18} color={uiColors.accentDark} />
              </View>
              <View style={styles.main}>
                <Text style={styles.itemTitle} numberOfLines={1}>
                  {item.title}
                </Text>
                <Text style={styles.itemMeta} numberOfLines={1}>
                  {item.meta}
                </Text>
              </View>
              <View style={styles.side}>
                {item.value ? (
                  <Text style={styles.value} numberOfLines={1}>
                    {item.value}
                  </Text>
                ) : null}
                {item.onPress ? (
                  <Ionicons name="chevron-forward" size={16} color={uiColors.textMuted} />
                ) : null}
              </View>
            </View>
          );

          if (!item.onPress) {
            return <View key={item.id}>{content}</View>;
          }

          return (
            <Pressable key={item.id} onPress={item.onPress} style={({ pressed }) => pressed && styles.pressed}>
              {content}
            </Pressable>
          );
        })}
      </View>
    )}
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
  emptyCard: {
    minHeight: 142,
    borderWidth: 1,
    borderColor: uiColors.border,
    borderRadius: uiRadii.card,
    backgroundColor: uiColors.surface,
    alignItems: "center",
    justifyContent: "center",
    paddingHorizontal: uiSpacing.lg,
    paddingVertical: uiSpacing.lg,
    gap: uiSpacing.xs
  },
  emptyIconWrap: {
    width: 48,
    height: 48,
    borderRadius: uiRadii.pill,
    alignItems: "center",
    justifyContent: "center",
    backgroundColor: uiColors.surfaceSubtle
  },
  emptyTitle: {
    ...uiTextStyles.bodyStrong,
    textAlign: "center"
  },
  emptyText: {
    ...uiTextStyles.helper,
    color: uiColors.textSubtle,
    textAlign: "center"
  },
  listCard: {
    borderWidth: 1,
    borderColor: uiColors.border,
    borderRadius: uiRadii.card,
    backgroundColor: uiColors.surface,
    overflow: "hidden"
  },
  row: {
    minHeight: 68,
    flexDirection: "row",
    alignItems: "center",
    gap: uiSpacing.sm,
    paddingHorizontal: uiSpacing.md,
    paddingVertical: uiSpacing.sm,
    borderBottomWidth: 1,
    borderBottomColor: uiColors.border
  },
  lastRow: {
    borderBottomWidth: 0
  },
  iconWrap: {
    width: 34,
    height: 34,
    borderRadius: uiRadii.pill,
    alignItems: "center",
    justifyContent: "center",
    backgroundColor: uiColors.accentSoft
  },
  main: {
    flex: 1,
    gap: 2
  },
  itemTitle: {
    ...uiTextStyles.bodyStrong
  },
  itemMeta: {
    ...uiTextStyles.note,
    color: uiColors.textSubtle
  },
  side: {
    maxWidth: 128,
    flexShrink: 0,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "flex-end",
    gap: 4
  },
  value: {
    fontSize: 14,
    lineHeight: 20,
    color: uiColors.text,
    fontWeight: "600",
    flexShrink: 1,
    textAlign: "right"
  },
  pressed: {
    backgroundColor: uiColors.surfaceSubtle
  }
});

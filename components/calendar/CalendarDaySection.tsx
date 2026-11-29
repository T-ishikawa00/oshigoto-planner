import Ionicons from "@expo/vector-icons/Ionicons";
import { Pressable, StyleSheet, Text, View } from "react-native";

import { uiColors, uiRadii, uiSpacing, uiTextStyles } from "@/lib/theme/tokens";

import { CalendarDayRow } from "./CalendarDayRow";
import type { CalendarDayGroup } from "./calendar-view-model";

type Props = {
  dateLabel: string;
  groups: CalendarDayGroup[];
  onPressAdd: () => void;
  onPressRow: (route: string) => void;
  addLabel?: string;
  emptyDescription?: string;
};

const groupLabels: Record<CalendarDayGroup["kind"], string> = {
  planned_event: "予定",
  event_record: "実績",
  expense: "支出",
  goods: "グッズ"
};

const groupChipTone: Record<CalendarDayGroup["kind"], { bg: string; fg: string }> = {
  planned_event: { bg: uiColors.accentSoft, fg: uiColors.accentDark },
  event_record: { bg: uiColors.surfaceSoft, fg: uiColors.textSubtle },
  expense: { bg: uiColors.accentSoft2, fg: uiColors.textSubtle },
  goods: { bg: uiColors.accentSoft2, fg: uiColors.accentDark }
};

export const CalendarDaySection = ({
  dateLabel,
  groups,
  onPressAdd,
  onPressRow,
  addLabel = "イベント追加",
  emptyDescription = "この日にイベントを追加できます"
}: Props) => {
  const filledGroups = groups.filter((group) => group.items.length > 0);

  return (
    <View style={styles.container}>
      <View style={styles.header}>
        <Text style={styles.dateLabel}>{dateLabel}</Text>
        <Pressable style={({ pressed }) => [styles.addButton, pressed && styles.pressed]} onPress={onPressAdd}>
          <Ionicons name="add" size={15} color={uiColors.accentDark} />
          <Text style={styles.addButtonText}>{addLabel}</Text>
        </Pressable>
      </View>

      {filledGroups.length === 0 ? (
        <View style={styles.empty}>
          <Ionicons name="calendar-outline" size={28} color={uiColors.textMuted} />
          <View style={styles.emptyCopy}>
            <Text style={styles.emptyTitle}>この日はまだ記録がありません</Text>
            <Text style={styles.emptyDescription}>{emptyDescription}</Text>
          </View>
        </View>
      ) : (
        <View style={styles.list}>
          {filledGroups.map((group, groupIndex) => (
            <View key={group.kind} style={[styles.group, groupIndex > 0 && styles.groupDivider]}>
              <View style={styles.groupHeader}>
                <Text
                  style={[
                    styles.groupChip,
                    {
                      backgroundColor: groupChipTone[group.kind].bg,
                      color: groupChipTone[group.kind].fg
                    }
                  ]}
                >
                  {groupLabels[group.kind]}
                </Text>
              </View>
              {group.items.map((item, itemIndex) => (
                <CalendarDayRow
                  key={item.id}
                  title={item.title}
                  subtitle={item.subtitle}
                  value={item.value}
                  onPress={item.route ? () => onPressRow(item.route!) : undefined}
                  isLast={itemIndex === group.items.length - 1}
                />
              ))}
            </View>
          ))}
        </View>
      )}
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    borderWidth: 1,
    borderColor: uiColors.border,
    borderRadius: uiRadii.card,
    backgroundColor: uiColors.surface,
    paddingHorizontal: uiSpacing.md,
    paddingVertical: uiSpacing.md,
    gap: uiSpacing.sm
  },
  header: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center"
  },
  dateLabel: {
    ...uiTextStyles.sectionTitle,
    flex: 1,
    paddingRight: uiSpacing.sm
  },
  addButton: {
    minHeight: 30,
    borderRadius: uiRadii.pill,
    borderWidth: StyleSheet.hairlineWidth,
    borderColor: uiColors.border,
    alignItems: "center",
    justifyContent: "center",
    backgroundColor: uiColors.surface,
    flexDirection: "row",
    gap: 4,
    paddingHorizontal: 10
  },
  addButtonText: {
    ...uiTextStyles.note,
    color: uiColors.accentDark,
    fontWeight: "600"
  },
  pressed: {
    backgroundColor: uiColors.surfaceSoft
  },
  empty: {
    borderWidth: StyleSheet.hairlineWidth,
    borderColor: uiColors.border,
    borderRadius: uiRadii.button,
    backgroundColor: uiColors.surfaceSoft,
    paddingHorizontal: uiSpacing.md,
    paddingVertical: uiSpacing.md,
    flexDirection: "row",
    alignItems: "center",
    gap: uiSpacing.sm
  },
  emptyCopy: {
    flex: 1,
    gap: 2
  },
  emptyTitle: {
    ...uiTextStyles.helper,
    fontWeight: "600",
    color: uiColors.text
  },
  emptyDescription: {
    ...uiTextStyles.note,
    color: uiColors.textMuted
  },
  list: {
    borderTopWidth: StyleSheet.hairlineWidth,
    borderTopColor: uiColors.border
  },
  group: {
    paddingVertical: uiSpacing.xs
  },
  groupDivider: {
    borderTopWidth: StyleSheet.hairlineWidth,
    borderTopColor: uiColors.border
  },
  groupHeader: {
    paddingVertical: 4
  },
  groupChip: {
    ...uiTextStyles.note,
    alignSelf: "flex-start",
    fontWeight: "600",
    paddingHorizontal: 8,
    paddingVertical: 2,
    borderRadius: uiRadii.pill,
    overflow: "hidden"
  }
});

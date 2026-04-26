import { Pressable, StyleSheet, Text, View } from "react-native";

import { uiColors, uiRadii, uiSpacing, uiTextStyles } from "@/lib/theme/tokens";

import type { CalendarMonthCell } from "./calendar-view-model";

const WEEKDAYS = ["日", "月", "火", "水", "木", "金", "土"] as const;

type Props = {
  cells: CalendarMonthCell[];
  selectedDate: string;
  todayKey: string;
  dayCountMap: Map<string, number>;
  onSelectDate: (dateKey: string) => void;
};

const getWeekdayColor = (index: number): string => {
  if (index === 0) {
    return uiColors.accentDark;
  }
  if (index === 6) {
    return uiColors.textSubtle;
  }
  return uiColors.textSubtle;
};

export const CalendarMonthGrid = ({
  cells,
  selectedDate,
  todayKey,
  dayCountMap,
  onSelectDate
}: Props) => (
  <View style={styles.container}>
    <View style={styles.weekRow}>
      {WEEKDAYS.map((weekday, index) => (
        <View key={weekday} style={styles.weekCell}>
          <Text style={[styles.weekday, { color: getWeekdayColor(index) }]}>{weekday}</Text>
        </View>
      ))}
    </View>

    <View style={styles.grid}>
      {cells.map((cell) => {
        const isSelected = cell.dateKey === selectedDate;
        const isToday = cell.dateKey === todayKey;
        const rawCount = dayCountMap.get(cell.dateKey) ?? 0;
        const dotCount = Math.min(3, rawCount);
        const day = new Date(`${cell.dateKey}T00:00:00`).getDay();

        return (
          <Pressable
            key={cell.dateKey}
            onPress={() => onSelectDate(cell.dateKey)}
            style={({ pressed }) => [
              styles.cell,
              isSelected && styles.selectedCell,
              isToday && styles.todayCell,
              pressed && styles.pressedCell
            ]}
          >
            <Text
              style={[
                styles.dayLabel,
                !cell.inCurrentMonth && styles.outsideDayLabel,
                {
                  color: cell.inCurrentMonth ? getWeekdayColor(day) : uiColors.textMuted
                },
                isToday && styles.todayDayLabel,
                isSelected && styles.selectedDayLabel
              ]}
            >
              {cell.dayLabel}
            </Text>
            <View style={styles.dotRow}>
              {Array.from({ length: dotCount }).map((_, index) => (
                <View key={`${cell.dateKey}-${index}`} style={[styles.dot, isSelected && styles.selectedDot]} />
              ))}
            </View>
          </Pressable>
        );
      })}
    </View>
  </View>
);

const styles = StyleSheet.create({
  container: {
    borderTopWidth: StyleSheet.hairlineWidth,
    borderTopColor: uiColors.border,
    borderBottomWidth: StyleSheet.hairlineWidth,
    borderBottomColor: uiColors.border,
    paddingVertical: uiSpacing.sm,
    gap: uiSpacing.sm
  },
  weekRow: {
    flexDirection: "row"
  },
  weekCell: {
    width: `${100 / 7}%`,
    alignItems: "center"
  },
  weekday: {
    ...uiTextStyles.note,
    fontWeight: "600"
  },
  grid: {
    flexDirection: "row",
    flexWrap: "wrap",
    rowGap: uiSpacing.xs
  },
  cell: {
    width: `${100 / 7}%`,
    alignItems: "center",
    justifyContent: "center",
    minHeight: 46,
    borderRadius: uiRadii.button,
    gap: 2
  },
  dayLabel: {
    ...uiTextStyles.body
  },
  outsideDayLabel: {
    color: uiColors.textMuted
  },
  selectedCell: {
    backgroundColor: uiColors.accentSoft
  },
  todayCell: {
    borderWidth: StyleSheet.hairlineWidth,
    borderColor: uiColors.accent
  },
  todayDayLabel: {
    color: uiColors.accentDark,
    fontWeight: "600"
  },
  selectedDayLabel: {
    color: uiColors.text,
    fontWeight: "600"
  },
  pressedCell: {
    backgroundColor: uiColors.surfaceSoft
  },
  dotRow: {
    minHeight: 6,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 3
  },
  dot: {
    width: 4,
    height: 4,
    borderRadius: uiRadii.pill,
    backgroundColor: uiColors.textMuted,
    opacity: 0.25
  },
  selectedDot: {
    backgroundColor: uiColors.accent,
    opacity: 0.35
  }
});

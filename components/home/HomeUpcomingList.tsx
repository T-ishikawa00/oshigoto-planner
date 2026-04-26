import { Pressable, StyleSheet, Text, View } from "react-native";

import { EVENT_STAGE_LABELS } from "@/lib/constants/display-labels";
import { uiColors, uiRadii, uiSpacing, uiTextStyles } from "@/lib/theme/tokens";
import type { EventStage } from "@/types/domain";

const stageToneStyles: Record<EventStage, { bg: string; fg: string; border: string }> = {
  watching: { bg: uiColors.surfaceSoft, fg: uiColors.textSubtle, border: uiColors.border },
  applying: { bg: uiColors.accentSoft2, fg: uiColors.textSubtle, border: uiColors.border },
  confirmed: { bg: uiColors.accentSoft, fg: uiColors.accentDark, border: uiColors.accentSoft2 },
  attended: { bg: uiColors.surfaceSoft, fg: uiColors.textSubtle, border: uiColors.border },
  skipped: { bg: uiColors.dangerSoft, fg: uiColors.dangerText, border: uiColors.border },
  cancelled: { bg: uiColors.dangerSoft, fg: uiColors.dangerText, border: uiColors.border }
};

type UpcomingItem = {
  id: string;
  eventDate: string;
  title: string;
  oshiName?: string;
  stage: EventStage;
  onPress: () => void;
};

type Props = {
  items: UpcomingItem[];
};

const getDateParts = (eventDate: string) => {
  const parsed = new Date(eventDate);
  if (Number.isNaN(parsed.getTime())) {
    return { month: "--", day: "--", weekday: "" };
  }
  return {
    month: new Intl.DateTimeFormat("ja-JP", { month: "numeric" }).format(parsed),
    day: new Intl.DateTimeFormat("ja-JP", { day: "numeric" }).format(parsed),
    weekday: new Intl.DateTimeFormat("ja-JP", { weekday: "short" }).format(parsed)
  };
};

export const HomeUpcomingList = ({ items }: Props) => (
  <View style={styles.section}>
    <View style={styles.heading}>
      <Text style={styles.title}>次のイベント</Text>
      <Text style={styles.subtitle}>近い順で3件まで</Text>
    </View>

    {items.length === 0 ? (
      <View style={styles.empty}>
        <Text style={styles.emptyTitle}>まだ予定がありません。</Text>
        <Text style={styles.emptyText}>最初のイベントを追加するとここに表示されます。</Text>
      </View>
    ) : (
      <View style={styles.list}>
        {items.map((item) => {
          const dateParts = getDateParts(item.eventDate);
          const stageTone = stageToneStyles[item.stage];
          return (
            <Pressable key={item.id} style={styles.row} onPress={item.onPress}>
              <View style={styles.dateBox}>
                <Text style={styles.dateMonth}>{`${dateParts.month}月`}</Text>
                <Text style={styles.dateDay}>{dateParts.day}</Text>
                <Text style={styles.dateWeekday}>{dateParts.weekday}</Text>
              </View>

              <View style={styles.main}>
                <Text style={styles.itemTitle} numberOfLines={1}>
                  {item.title}
                </Text>
                <Text style={styles.itemMeta} numberOfLines={1}>
                  {item.oshiName ?? "推し未設定"}
                </Text>
              </View>

              <View
                style={[
                  styles.stagePill,
                  {
                    backgroundColor: stageTone.bg,
                    borderColor: stageTone.border
                  }
                ]}
              >
                <Text style={[styles.stageText, { color: stageTone.fg }]}>{EVENT_STAGE_LABELS[item.stage]}</Text>
              </View>
            </Pressable>
          );
        })}
      </View>
    )}
  </View>
);

const styles = StyleSheet.create({
  section: {
    gap: uiSpacing.md
  },
  heading: {
    gap: 2
  },
  title: {
    ...uiTextStyles.sectionTitle,
    color: uiColors.text
  },
  subtitle: {
    ...uiTextStyles.note,
    color: uiColors.textSubtle
  },
  empty: {
    gap: 4,
    paddingVertical: uiSpacing.xs
  },
  emptyTitle: {
    ...uiTextStyles.helper,
    fontWeight: "600",
    color: uiColors.text
  },
  emptyText: {
    ...uiTextStyles.note,
    color: uiColors.textSubtle
  },
  list: {
    borderTopWidth: 1,
    borderTopColor: uiColors.border
  },
  row: {
    flexDirection: "row",
    alignItems: "center",
    gap: uiSpacing.md,
    borderBottomWidth: 1,
    borderBottomColor: uiColors.border,
    paddingVertical: uiSpacing.sm
  },
  dateBox: {
    width: 54,
    alignItems: "center",
    justifyContent: "center",
    borderWidth: 1,
    borderColor: uiColors.border,
    borderRadius: uiRadii.button,
    paddingVertical: 4,
    gap: 1
  },
  dateMonth: {
    ...uiTextStyles.note,
    color: uiColors.textSubtle
  },
  dateDay: {
    fontSize: 18,
    lineHeight: 20,
    fontWeight: "600",
    color: uiColors.text
  },
  dateWeekday: {
    ...uiTextStyles.note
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
  stagePill: {
    borderWidth: 1,
    borderRadius: 999,
    paddingHorizontal: uiSpacing.sm,
    paddingVertical: 4
  },
  stageText: {
    ...uiTextStyles.note,
    fontWeight: "600"
  }
});

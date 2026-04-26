import { Pressable, StyleSheet, Text, View, type GestureResponderEvent } from "react-native";

import { StatusBadge } from "@/components/ui/StatusBadge";
import { EVENT_STAGE_LABELS, TICKET_STATUS_LABELS } from "@/lib/constants/display-labels";
import { formatCurrency } from "@/lib/formatters/currency";
import { uiColors, uiRadii, uiSpacing, uiTextStyles } from "@/lib/theme/tokens";
import type { Event, TicketStatus } from "@/types/domain";

type Props = {
  event: Event;
  oshiName?: string;
  ticketStatus?: TicketStatus;
  totalCost: number;
  onPress: () => void;
  onArchive?: () => void;
  layout?: "card" | "list";
};

const stageToneMap: Record<Event["stage"], "accent" | "warning" | "success" | "danger" | "neutral"> = {
  watching: "accent",
  applying: "warning",
  confirmed: "success",
  attended: "neutral",
  skipped: "danger",
  cancelled: "danger"
};

const ticketToneMap: Record<
  TicketStatus,
  "accent" | "warning" | "success" | "danger" | "neutral"
> = {
  none: "neutral",
  to_apply: "accent",
  applied: "warning",
  won_unpaid: "warning",
  paid: "success",
  issued: "success",
  lost: "danger"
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

const getArchivePressHandler =
  (onArchive?: () => void) => (event: GestureResponderEvent): void => {
    event.stopPropagation();
    onArchive?.();
  };

export const EventCard = ({
  event,
  oshiName,
  ticketStatus = "none",
  totalCost,
  onPress,
  onArchive,
  layout = "card"
}: Props) => {
  const dateParts = getDateParts(event.eventDate);
  const isList = layout === "list";

  return (
    <Pressable
      style={({ pressed }) => [
        styles.containerBase,
        isList ? styles.containerList : styles.containerCard,
        pressed && styles.pressed
      ]}
      onPress={onPress}
    >
      <View style={styles.topRow}>
        <View style={[styles.dateTile, isList ? styles.dateTileList : styles.dateTileCard]}>
          <Text style={styles.dateMonth}>{`${dateParts.month}月`}</Text>
          <Text style={styles.dateDay}>{dateParts.day}</Text>
          <Text style={styles.dateWeekday}>{dateParts.weekday}</Text>
        </View>

        <View style={styles.main}>
          <View style={styles.titleRow}>
            <Text style={styles.title}>{event.title}</Text>
            {onArchive ? (
              <Pressable onPress={getArchivePressHandler(onArchive)} style={styles.archiveButton}>
                <Text style={styles.archiveLabel}>{"アーカイブ"}</Text>
              </Pressable>
            ) : null}
          </View>

          <Text style={styles.meta} numberOfLines={1}>
            {oshiName ?? "推し未設定"}
            {event.venue ? ` ・ ${event.venue}` : ""}
          </Text>

          <View style={styles.badges}>
            <StatusBadge label={EVENT_STAGE_LABELS[event.stage]} tone={stageToneMap[event.stage]} />
            <StatusBadge label={TICKET_STATUS_LABELS[ticketStatus]} tone={ticketToneMap[ticketStatus]} />
          </View>
        </View>
      </View>

      <View style={styles.bottomRow}>
        <Text style={styles.costLabel}>{"総額"}</Text>
        <Text style={styles.costValue}>{formatCurrency(totalCost)}</Text>
      </View>
    </Pressable>
  );
};

const styles = StyleSheet.create({
  containerBase: {
    gap: uiSpacing.xs
  },
  containerCard: {
    borderWidth: 1,
    borderColor: uiColors.border,
    borderRadius: uiRadii.card,
    backgroundColor: uiColors.surface,
    paddingHorizontal: uiSpacing.lg,
    paddingVertical: uiSpacing.lg
  },
  containerList: {
    borderBottomWidth: 1,
    borderBottomColor: uiColors.border,
    backgroundColor: "transparent",
    paddingHorizontal: 0,
    paddingVertical: uiSpacing.md
  },
  pressed: {
    opacity: 0.86
  },
  topRow: {
    flexDirection: "row",
    gap: uiSpacing.md
  },
  dateTile: {
    width: 58,
    alignItems: "center",
    justifyContent: "center",
    gap: 1
  },
  dateTileCard: {
    borderRadius: 12,
    backgroundColor: uiColors.surfaceSoft,
    borderWidth: 1,
    borderColor: uiColors.border,
    paddingVertical: uiSpacing.xs
  },
  dateTileList: {
    borderRadius: 12,
    borderWidth: 1,
    borderColor: uiColors.border,
    backgroundColor: "transparent",
    paddingVertical: 4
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
    gap: 6
  },
  titleRow: {
    flexDirection: "row",
    alignItems: "flex-start",
    justifyContent: "space-between",
    gap: uiSpacing.sm
  },
  title: {
    ...uiTextStyles.cardTitle,
    flex: 1
  },
  archiveButton: {
    paddingVertical: 1
  },
  archiveLabel: {
    ...uiTextStyles.note,
    color: uiColors.textSubtle,
    fontWeight: "500"
  },
  meta: {
    ...uiTextStyles.helper,
    color: uiColors.textSubtle
  },
  badges: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: uiSpacing.xs
  },
  bottomRow: {
    flexDirection: "row",
    justifyContent: "flex-end",
    alignItems: "baseline",
    gap: uiSpacing.xs
  },
  costLabel: {
    ...uiTextStyles.note,
    color: uiColors.textMuted
  },
  costValue: {
    ...uiTextStyles.bodyStrong
  }
});

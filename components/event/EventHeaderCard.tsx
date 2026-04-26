import { StyleSheet, Text, View } from "react-native";

import { StatusBadge } from "@/components/ui/StatusBadge";
import { SectionBlock } from "@/components/ui/SectionBlock";
import { EVENT_STAGE_LABELS, TICKET_STATUS_LABELS } from "@/lib/constants/display-labels";
import { formatCurrency } from "@/lib/formatters/currency";
import { formatDateLabel } from "@/lib/formatters/date";
import { uiColors, uiSpacing, uiTextStyles } from "@/lib/theme/tokens";
import { type Event, type TicketStatus } from "@/types/domain";

type Props = {
  event: Event;
  oshiName?: string;
  ticketStatus: TicketStatus;
  totalCost: number;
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

export const EventHeaderCard = ({ event, oshiName, ticketStatus, totalCost }: Props) => (
  <SectionBlock title="イベント概要" tone="hero">
    <View style={styles.headlineRow}>
      <Text style={styles.title}>{event.title}</Text>
      <Text style={styles.date}>{formatDateLabel(event.eventDate)}</Text>
    </View>

    <View style={styles.metaGrid}>
      <View style={styles.metaItem}>
        <Text style={styles.metaLabel}>推し</Text>
        <Text style={styles.metaValue}>{oshiName ?? "未設定"}</Text>
      </View>
      <View style={styles.metaItem}>
        <Text style={styles.metaLabel}>会場</Text>
        <Text style={styles.metaValue}>{event.venue || "未設定"}</Text>
      </View>
    </View>

    <View style={styles.badges}>
      <StatusBadge label={EVENT_STAGE_LABELS[event.stage]} tone={stageToneMap[event.stage]} />
      <StatusBadge label={TICKET_STATUS_LABELS[ticketStatus]} tone={ticketToneMap[ticketStatus]} />
    </View>

    <View style={styles.totalRow}>
      <Text style={styles.totalLabel}>合計</Text>
      <Text style={styles.totalValue}>{formatCurrency(totalCost)}</Text>
    </View>
  </SectionBlock>
);

const styles = StyleSheet.create({
  headlineRow: {
    flexDirection: "row",
    alignItems: "flex-start",
    justifyContent: "space-between",
    gap: uiSpacing.sm
  },
  title: {
    ...uiTextStyles.cardTitle,
    flex: 1
  },
  date: {
    ...uiTextStyles.helper,
    color: uiColors.textSubtle,
    fontWeight: "500"
  },
  metaGrid: {
    flexDirection: "row",
    gap: uiSpacing.sm
  },
  metaItem: {
    flex: 1,
    gap: 2
  },
  metaLabel: {
    ...uiTextStyles.note
  },
  metaValue: {
    ...uiTextStyles.bodyStrong
  },
  badges: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: uiSpacing.xs
  },
  totalRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "baseline",
    borderTopWidth: 1,
    borderTopColor: uiColors.border,
    paddingTop: uiSpacing.sm
  },
  totalLabel: {
    ...uiTextStyles.helper
  },
  totalValue: {
    ...uiTextStyles.metric,
    fontWeight: "600"
  }
});

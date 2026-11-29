import Ionicons from "@expo/vector-icons/Ionicons";
import { router } from "expo-router";
import { useMemo } from "react";
import { Pressable, StyleSheet, Text, TextInput, View } from "react-native";

import { FreePlanBannerAd } from "@/components/ads/FreePlanBannerAd";
import { CategoryBreakdownList } from "@/components/report/CategoryBreakdownList";
import { MonthlyTotalCard } from "@/components/report/MonthlyTotalCard";
import { ReportEmptyNote } from "@/components/report/ReportEmptyNote";
import { ReportSectionList } from "@/components/report/ReportSectionList";
import { CurrentOshiContextBar } from "@/components/ui/CurrentOshiContextBar";
import { FirstStepGuideCard } from "@/components/ui/FirstStepGuideCard";
import { ScreenContainer } from "@/components/ui/ScreenContainer";
import { useCurrentOshi } from "@/hooks/use-current-oshi";
import { usePlanEntitlements } from "@/hooks/use-plan-entitlements";
import { SHOW_MONETIZATION_FEATURES } from "@/lib/constants/release-mode";
import { formatCurrency } from "@/lib/formatters/currency";
import { toISODateString } from "@/lib/formatters/date";
import { selectDefaultEventForOshi } from "@/lib/selectors/event-selectors";
import {
  selectMonthlyCategoryBreakdown,
  selectMonthlyEventTotals,
  selectMonthlyExpenseTotal
} from "@/lib/selectors/report-selectors";
import { uiColors, uiSpacing, uiTextStyles } from "@/lib/theme/tokens";
import { useEventStore } from "@/store/event-store";
import { useExpenseStore } from "@/store/expense-store";
import { useUiStore } from "@/store/ui-store";

export default function ReportScreen() {
  const expenses = useExpenseStore((state) => state.expenses);
  const events = useEventStore((state) => state.events);
  const { currentOshi, currentOshiId } = useCurrentOshi();
  const reportMonth = useUiStore((state) => state.reportMonth);
  const setReportMonth = useUiStore((state) => state.setReportMonth);
  const { adsRemoved } = usePlanEntitlements();
  const todayKey = useMemo(() => toISODateString(new Date()), []);

  const scopedExpenses = useMemo(
    () => (currentOshiId ? expenses.filter((expense) => expense.oshiId === currentOshiId) : []),
    [currentOshiId, expenses]
  );
  const scopedEvents = useMemo(
    () => (currentOshiId ? events.filter((event) => event.oshiId === currentOshiId) : []),
    [currentOshiId, events]
  );
  const total = selectMonthlyExpenseTotal(scopedExpenses, reportMonth);
  const categoryBreakdown = selectMonthlyCategoryBreakdown(scopedExpenses, reportMonth);
  const eventTotals = selectMonthlyEventTotals(scopedEvents, scopedExpenses, reportMonth);
  const visibleEventIds = useMemo(
    () => new Set(scopedEvents.map((event) => event.id)),
    [scopedEvents]
  );
  const addTargetEvent = useMemo(
    () => selectDefaultEventForOshi(events, currentOshiId, todayKey),
    [currentOshiId, events, todayKey]
  );

  const reportGuide = useMemo(() => {
    if (!currentOshi) {
      return {
        title: "まずは推しを設定しましょう",
        actionLabel: "推しを追加",
        onPress: () => router.push("/oshi/new?returnTo=/report")
      };
    }

    if (!addTargetEvent) {
      return {
        title: "支出を記録するために、先にイベントを登録しましょう",
        actionLabel: "イベントを追加",
        onPress: () => router.push("/events/new")
      };
    }

    return {
      title: "支出を追加するとレポートに反映されます",
      actionLabel: "支出を追加",
      onPress: () => router.push(`/events/${addTargetEvent.id}/expense/new`)
    };
  }, [addTargetEvent, currentOshi]);

  return (
    <ScreenContainer contentStyle={styles.content}>
      <Text style={styles.screenTitle}>レポート</Text>

      <CurrentOshiContextBar
        variant="compact"
        currentOshi={currentOshi}
        onPressSwitch={() => router.push("/oshi?returnTo=/report")}
        switchLabel={currentOshi ? "切替" : "設定"}
      />

      {!currentOshi || scopedExpenses.length === 0 ? (
        <FirstStepGuideCard
          title={reportGuide.title}
          actionLabel={reportGuide.actionLabel}
          onPressAction={reportGuide.onPress}
        />
      ) : null}

      <View style={styles.monthSection}>
        <Text style={styles.monthHeading}>集計する月</Text>
        <View style={styles.monthPickerRow}>
          <TextInput
            style={styles.monthInput}
            value={reportMonth}
            onChangeText={(value) => setReportMonth(value.slice(0, 7))}
            placeholder="YYYY-MM"
            placeholderTextColor={uiColors.textMuted}
            keyboardType="numeric"
            maxLength={7}
          />
          <Ionicons name="chevron-down" size={15} color={uiColors.textMuted} />
        </View>
      </View>

      <MonthlyTotalCard monthLabel={reportMonth} total={total} />

      <Text style={styles.note}>集計は支出のみです。イベント別の合計も確認できます。</Text>

      <CategoryBreakdownList items={categoryBreakdown} />

      <ReportSectionList title="イベント別合計">
        {eventTotals.length === 0 ? (
          <ReportEmptyNote text="イベントに紐づく支出を追加すると、イベント別に集計できます。" />
        ) : (
          <View style={styles.list}>
            {eventTotals.map((row, index) => {
              const canOpenDetail = visibleEventIds.has(row.eventId);
              const rowStyle = [styles.row, index === eventTotals.length - 1 && styles.lastRow];
              const content = (
                <>
                  <Text
                    style={[styles.title, !canOpenDetail && styles.disabledTitle]}
                    numberOfLines={1}
                  >
                    {row.title}
                  </Text>
                  <View style={styles.totalGroup}>
                    <Text style={[styles.total, !canOpenDetail && styles.disabledTotal]} numberOfLines={1}>
                      {formatCurrency(row.total)}
                    </Text>
                    {canOpenDetail ? (
                      <Ionicons name="chevron-forward" size={15} color={uiColors.textMuted} />
                    ) : null}
                  </View>
                </>
              );

              if (!canOpenDetail) {
                return (
                  <View key={row.eventId} style={rowStyle}>
                    {content}
                  </View>
                );
              }

              return (
                <Pressable
                  key={row.eventId}
                  onPress={() => router.push(`/events/${row.eventId}`)}
                  style={({ pressed }) => [rowStyle, pressed && styles.rowPressed]}
                >
                  {content}
                </Pressable>
              );
            })}
          </View>
        )}
      </ReportSectionList>

      {SHOW_MONETIZATION_FEATURES && !adsRemoved ? <FreePlanBannerAd /> : null}
    </ScreenContainer>
  );
}

const styles = StyleSheet.create({
  content: {
    gap: 16
  },
  screenTitle: {
    ...uiTextStyles.screenTitle
  },
  monthSection: {
    gap: uiSpacing.xs
  },
  monthHeading: {
    ...uiTextStyles.helper,
    color: uiColors.textSubtle,
    fontWeight: "600"
  },
  monthPickerRow: {
    minHeight: 42,
    borderWidth: StyleSheet.hairlineWidth,
    borderColor: uiColors.border,
    borderRadius: 11,
    backgroundColor: uiColors.surface,
    paddingHorizontal: uiSpacing.md,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    gap: uiSpacing.xs
  },
  monthInput: {
    ...uiTextStyles.body,
    flex: 1,
    paddingVertical: 0
  },
  note: {
    ...uiTextStyles.note,
    color: uiColors.textSubtle,
    marginTop: -4,
    marginBottom: 2
  },
  list: {
    gap: 0
  },
  row: {
    flexDirection: "row",
    justifyContent: "space-between",
    borderBottomWidth: StyleSheet.hairlineWidth,
    borderColor: uiColors.border,
    paddingVertical: uiSpacing.sm,
    gap: uiSpacing.xs
  },
  lastRow: {
    borderBottomWidth: 0
  },
  title: {
    ...uiTextStyles.helper,
    color: uiColors.text,
    flex: 1
  },
  total: {
    ...uiTextStyles.bodyStrong
  },
  totalGroup: {
    flexDirection: "row",
    alignItems: "center",
    gap: 4,
    flexShrink: 0
  },
  disabledTitle: {
    color: uiColors.textMuted
  },
  disabledTotal: {
    color: uiColors.textSubtle
  },
  rowPressed: {
    backgroundColor: uiColors.surfaceSoft
  }
});

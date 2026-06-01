import { router } from "expo-router";
import { useMemo, useState } from "react";
import { StyleSheet, Text, View } from "react-native";

import { FreePlanBannerAd } from "@/components/ads/FreePlanBannerAd";
import { CalendarDaySection } from "@/components/calendar/CalendarDaySection";
import { CalendarMonthGrid } from "@/components/calendar/CalendarMonthGrid";
import { CalendarMonthHeader } from "@/components/calendar/CalendarMonthHeader";
import {
  buildDayCountMap,
  buildDayGroups,
  buildMonthCells,
  createInitialMonth,
  formatMonthLabel,
  formatSelectedDateLabel,
  keepDayInMonth,
  shiftMonth
} from "@/components/calendar/calendar-view-model";
import { AppButton } from "@/components/ui/AppButton";
import { CurrentOshiContextBar } from "@/components/ui/CurrentOshiContextBar";
import { ScreenContainer } from "@/components/ui/ScreenContainer";
import { UpgradePromptSheet } from "@/components/ui/UpgradePromptSheet";
import { useCurrentOshi } from "@/hooks/use-current-oshi";
import { usePlanEntitlements } from "@/hooks/use-plan-entitlements";
import { SHOW_MONETIZATION_FEATURES } from "@/lib/constants/release-mode";
import { toISODateString } from "@/lib/formatters/date";
import { uiColors, uiRadii, uiSpacing, uiTextStyles } from "@/lib/theme/tokens";
import { useEventStore } from "@/store/event-store";
import { useExpenseStore } from "@/store/expense-store";
import { useGoodsStore } from "@/store/goods-store";
import { useOshiStore } from "@/store/oshi-store";
import { useUiStore } from "@/store/ui-store";

export default function EventsListScreen() {
  const events = useEventStore((state) => state.events);
  const expenses = useExpenseStore((state) => state.expenses);
  const goodsItems = useGoodsStore((state) => state.goodsItems);
  const oshis = useOshiStore((state) => state.oshis);
  const { currentOshi, currentOshiId } = useCurrentOshi();
  const upgradePrompt = useUiStore((state) => state.upgradePrompt);
  const openUpgradePrompt = useUiStore((state) => state.openUpgradePrompt);
  const closeUpgradePrompt = useUiStore((state) => state.closeUpgradePrompt);
  const { adsRemoved, canCreateMoreEvent } = usePlanEntitlements();
  const todayKey = useMemo(() => toISODateString(new Date()), []);
  const [visibleMonth, setVisibleMonth] = useState(() => createInitialMonth());
  const [selectedDate, setSelectedDate] = useState(todayKey);
  const monthLabel = useMemo(() => formatMonthLabel(visibleMonth), [visibleMonth]);

  const monthCells = useMemo(() => buildMonthCells(visibleMonth), [visibleMonth]);
  const scopedEvents = useMemo(
    () => (currentOshiId ? events.filter((event) => event.oshiId === currentOshiId) : []),
    [currentOshiId, events]
  );
  const scopedExpenses = useMemo(
    () => (currentOshiId ? expenses.filter((expense) => expense.oshiId === currentOshiId) : []),
    [currentOshiId, expenses]
  );
  const scopedGoodsItems = useMemo(
    () => (currentOshiId ? goodsItems.filter((item) => item.oshiId === currentOshiId) : []),
    [currentOshiId, goodsItems]
  );
  const scopedOshis = useMemo(
    () => (currentOshiId ? oshis.filter((oshi) => oshi.id === currentOshiId) : []),
    [currentOshiId, oshis]
  );

  const hasCalendarData = scopedEvents.length + scopedExpenses.length + scopedGoodsItems.length > 0;

  const dayCountMap = useMemo(
    () =>
      buildDayCountMap({
        events: scopedEvents,
        expenses: scopedExpenses,
        goodsItems: scopedGoodsItems
      }),
    [scopedEvents, scopedExpenses, scopedGoodsItems]
  );
  const dayGroups = useMemo(
    () =>
      buildDayGroups({
        selectedDate,
        events: scopedEvents,
        expenses: scopedExpenses,
        goodsItems: scopedGoodsItems,
        oshis: scopedOshis
      }),
    [selectedDate, scopedEvents, scopedExpenses, scopedGoodsItems, scopedOshis]
  );
  const selectedDateLabel = useMemo(() => formatSelectedDateLabel(selectedDate), [selectedDate]);

  const moveMonth = (diff: number) => {
    const nextMonth = shiftMonth(visibleMonth, diff);
    setVisibleMonth(nextMonth);
    setSelectedDate((current) => keepDayInMonth(current, nextMonth));
  };

  const handleSelectDate = (dateKey: string) => {
    setSelectedDate(dateKey);
    const date = new Date(`${dateKey}T00:00:00`);
    if (
      date.getFullYear() !== visibleMonth.getFullYear() ||
      date.getMonth() !== visibleMonth.getMonth()
    ) {
      setVisibleMonth(new Date(date.getFullYear(), date.getMonth(), 1));
    }
  };

  const handleAdd = () => {
    if (!currentOshi) {
      router.push("/oshi/new?returnTo=/events");
      return;
    }
    if (!canCreateMoreEvent) {
      openUpgradePrompt("event_limit");
      return;
    }
    router.push(`/events/new?date=${selectedDate}`);
  };

  return (
    <ScreenContainer contentStyle={styles.content}>
      <View style={styles.header}>
        <View style={styles.headerCopy}>
          <Text style={styles.screenTitle}>カレンダー</Text>
          <Text style={styles.lead}>推し活の予定と記録を確認できます</Text>
        </View>
        <AppButton title={currentOshi ? "＋ イベント" : "推しを設定"} compact onPress={handleAdd} />
      </View>

      <CurrentOshiContextBar
        variant="compact"
        currentOshi={currentOshi}
        onPressSwitch={() => router.push("/oshi?returnTo=/events")}
        switchLabel={currentOshi ? "切替" : "設定"}
      />

      {!currentOshi || !hasCalendarData ? (
        <View style={styles.setupHint}>
          <View style={styles.setupHintCopy}>
            <Text style={styles.setupHintLabel}>最初の一歩</Text>
            <Text style={styles.setupHintTitle}>
              {currentOshi ? "右上のイベント追加から予定を登録できます" : "推し別に予定を確認できます"}
            </Text>
          </View>
          {!currentOshi ? (
            <AppButton
              title="推しを設定"
              variant="secondary"
              compact
              onPress={() => router.push("/oshi/new?returnTo=/events")}
            />
          ) : null}
        </View>
      ) : null}

      <View style={styles.calendarCard}>
        <CalendarMonthHeader
          monthLabel={monthLabel}
          onPressPrev={() => moveMonth(-1)}
          onPressNext={() => moveMonth(1)}
        />

        <CalendarMonthGrid
          cells={monthCells}
          selectedDate={selectedDate}
          todayKey={todayKey}
          dayCountMap={dayCountMap}
          onSelectDate={handleSelectDate}
        />
      </View>

      <CalendarDaySection
        dateLabel={selectedDateLabel}
        groups={dayGroups}
        onPressAdd={handleAdd}
        onPressRow={(route) => router.push(route as never)}
        addLabel={currentOshi ? "イベント追加" : "推しを設定"}
        emptyDescription={
          currentOshi
            ? "この日にイベントを追加できます。支出・グッズはイベント詳細から記録できます"
            : "先に推しを設定すると、この日にイベントを追加できます"
        }
      />

      {SHOW_MONETIZATION_FEATURES && !adsRemoved ? <FreePlanBannerAd /> : null}

      <UpgradePromptSheet
        visible={upgradePrompt.isVisible}
        reason={upgradePrompt.reason}
        onClose={closeUpgradePrompt}
      />
    </ScreenContainer>
  );
}

const styles = StyleSheet.create({
  content: {
    gap: 14
  },
  header: {
    flexDirection: "row",
    alignItems: "flex-start",
    justifyContent: "space-between",
    gap: uiSpacing.md
  },
  headerCopy: {
    flex: 1,
    gap: 4
  },
  screenTitle: {
    ...uiTextStyles.screenTitle
  },
  lead: {
    ...uiTextStyles.helper,
    color: uiColors.textSubtle
  },
  setupHint: {
    borderWidth: 1,
    borderColor: uiColors.border,
    borderRadius: uiRadii.card,
    backgroundColor: uiColors.surface,
    paddingHorizontal: uiSpacing.md,
    paddingVertical: uiSpacing.sm,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    gap: uiSpacing.sm
  },
  setupHintCopy: {
    flex: 1,
    gap: 1
  },
  setupHintLabel: {
    ...uiTextStyles.note,
    color: uiColors.textMuted,
    fontWeight: "600"
  },
  setupHintTitle: {
    ...uiTextStyles.helper,
    color: uiColors.text
  },
  calendarCard: {
    borderWidth: 1,
    borderColor: uiColors.border,
    borderRadius: uiRadii.card,
    backgroundColor: uiColors.surface,
    paddingHorizontal: uiSpacing.md,
    paddingVertical: uiSpacing.md,
    gap: uiSpacing.sm
  }
});

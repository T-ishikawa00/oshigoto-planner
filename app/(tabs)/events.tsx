import { router } from "expo-router";
import { useMemo, useState } from "react";
import { StyleSheet, Text } from "react-native";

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
import { CurrentOshiContextBar } from "@/components/ui/CurrentOshiContextBar";
import { FirstStepGuideCard } from "@/components/ui/FirstStepGuideCard";
import { ScreenContainer } from "@/components/ui/ScreenContainer";
import { UpgradePromptSheet } from "@/components/ui/UpgradePromptSheet";
import { useCurrentOshi } from "@/hooks/use-current-oshi";
import { usePlanEntitlements } from "@/hooks/use-plan-entitlements";
import { SHOW_MONETIZATION_FEATURES } from "@/lib/constants/release-mode";
import { toISODateString } from "@/lib/formatters/date";
import { uiTextStyles } from "@/lib/theme/tokens";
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
    if (!canCreateMoreEvent) {
      openUpgradePrompt("event_limit");
      return;
    }
    router.push(`/events/new?date=${selectedDate}`);
  };

  return (
    <ScreenContainer contentStyle={styles.content}>
      <Text style={styles.screenTitle}>カレンダー</Text>

      <CurrentOshiContextBar
        variant="compact"
        currentOshi={currentOshi}
        onPressSwitch={() => router.push("/oshi?returnTo=/events")}
        switchLabel={currentOshi ? "切替" : "設定"}
      />

      {!currentOshi || !hasCalendarData ? (
        <FirstStepGuideCard
          title={currentOshi ? "最初のイベントを登録しましょう" : "まずは推しを設定しましょう"}
          actionLabel={currentOshi ? "イベントを追加" : "推しを追加"}
          onPressAction={() => (currentOshi ? handleAdd() : router.push("/oshi/new"))}
        />
      ) : null}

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

      <CalendarDaySection
        dateLabel={selectedDateLabel}
        groups={dayGroups}
        onPressAdd={handleAdd}
        onPressRow={(route) => router.push(route as never)}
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
    gap: 18
  },
  screenTitle: {
    ...uiTextStyles.screenTitle
  }
});

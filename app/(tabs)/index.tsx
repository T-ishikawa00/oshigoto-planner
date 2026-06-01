import { router } from "expo-router";
import { useMemo } from "react";
import { StyleSheet, Text, View } from "react-native";

import { FreePlanBannerAd } from "@/components/ads/FreePlanBannerAd";
import { HomeHeroSummary } from "@/components/home/HomeHeroSummary";
import { HomeMetricsStrip } from "@/components/home/HomeMetricsStrip";
import { HomeQuickActions } from "@/components/home/HomeQuickActions";
import {
  HomeRecentRecords,
  type HomeRecentRecordItem
} from "@/components/home/HomeRecentRecords";
import { CurrentOshiContextBar } from "@/components/ui/CurrentOshiContextBar";
import { FirstStepGuideCard } from "@/components/ui/FirstStepGuideCard";
import { ScreenContainer } from "@/components/ui/ScreenContainer";
import { useCurrentOshi } from "@/hooks/use-current-oshi";
import { useHomeSummary } from "@/hooks/use-home-summary";
import { usePlanEntitlements } from "@/hooks/use-plan-entitlements";
import {
  EVENT_STAGE_LABELS,
  EXPENSE_CATEGORY_LABELS,
  EXPENSE_ENTRY_TYPE_LABELS,
  GOODS_STATUS_LABELS
} from "@/lib/constants/display-labels";
import { SHOW_MONETIZATION_FEATURES } from "@/lib/constants/release-mode";
import { formatCurrency } from "@/lib/formatters/currency";
import { toISODateString } from "@/lib/formatters/date";
import { selectDefaultEventForOshi } from "@/lib/selectors/event-selectors";
import { uiColors, uiTextStyles } from "@/lib/theme/tokens";
import { useEventStore } from "@/store/event-store";
import { useExpenseStore } from "@/store/expense-store";
import { useGoodsStore } from "@/store/goods-store";

const ONE_DAY_MS = 24 * 60 * 60 * 1000;

const toLocalDateFromISO = (value: string): Date => {
  const [yearText, monthText, dayText] = value.split("-");
  return new Date(Number(yearText), Number(monthText) - 1, Number(dayText));
};

const getDayDiff = (targetDate: string, todayDate: string): number => {
  const target = toLocalDateFromISO(targetDate);
  const today = toLocalDateFromISO(todayDate);
  return Math.max(0, Math.round((target.getTime() - today.getTime()) / ONE_DAY_MS));
};

const formatDateNote = (value: string): string => {
  const parsed = toLocalDateFromISO(value);
  const month = new Intl.DateTimeFormat("ja-JP", { month: "numeric" }).format(parsed);
  const day = new Intl.DateTimeFormat("ja-JP", { day: "numeric" }).format(parsed);
  const weekday = new Intl.DateTimeFormat("ja-JP", { weekday: "short" }).format(parsed);
  return `${month}月${day}日（${weekday}）`;
};

const getMonthKeyFromDateTime = (value?: string): string | null => {
  if (!value) {
    return null;
  }
  const datePart = value.split("T")[0];
  if (!datePart || datePart.length < 7) {
    return null;
  }
  return datePart.slice(0, 7);
};

export default function HomeScreen() {
  const { monthKey, monthlyExpenseTotal, upcomingEvents, currentOshiId } = useHomeSummary();
  const { currentOshi } = useCurrentOshi();
  const { adsRemoved } = usePlanEntitlements();
  const events = useEventStore((state) => state.events);
  const expenses = useExpenseStore((state) => state.expenses);
  const goodsItems = useGoodsStore((state) => state.goodsItems);
  const todayKey = useMemo(() => toISODateString(new Date()), []);
  const nextEvent = upcomingEvents[0];

  const scopedEvents = useMemo(
    () => events.filter((event) => !event.isArchived && event.oshiId === currentOshiId),
    [currentOshiId, events]
  );

  const addTargetEvent = useMemo(
    () => selectDefaultEventForOshi(events, currentOshiId, todayKey),
    [currentOshiId, events, todayKey]
  );

  const heroContent = useMemo(() => {
    if (!nextEvent) {
      return {
        heading: "次の推し活",
        primary: "まだ予定はありません",
        note: "イベントを追加すると、ここに次の予定が表示されます"
      };
    }

    const dayDiff = getDayDiff(nextEvent.eventDate, todayKey);
    return {
      heading: "次の推し活",
      primary: dayDiff === 0 ? "今日です" : `あと${dayDiff}日`,
      note: `${formatDateNote(nextEvent.eventDate)} ・ ${nextEvent.title}`
    };
  }, [nextEvent, todayKey]);

  const monthlyEventCount = useMemo(
    () =>
      events.filter(
        (event) =>
          !event.isArchived &&
          event.oshiId === currentOshiId &&
          event.eventDate.startsWith(monthKey)
      ).length,
    [currentOshiId, events, monthKey]
  );

  const monthlyGoodsCount = useMemo(
    () =>
      goodsItems.filter((item) => {
        if (item.oshiId !== currentOshiId || item.status !== "purchased") {
          return false;
        }
        const maybePurchaseDate =
          typeof (item as { purchaseDate?: string }).purchaseDate === "string"
            ? (item as { purchaseDate?: string }).purchaseDate
            : undefined;
        const itemMonthKey =
          maybePurchaseDate?.slice(0, 7) ??
          getMonthKeyFromDateTime(item.updatedAt) ??
          getMonthKeyFromDateTime(item.createdAt);
        return itemMonthKey === monthKey;
      }).length,
    [currentOshiId, goodsItems, monthKey]
  );

  const recentRecords = useMemo<HomeRecentRecordItem[]>(() => {
    if (!currentOshiId) {
      return [];
    }

    const recentEvents = events
      .filter((event) => !event.isArchived && event.oshiId === currentOshiId)
      .map((event) => ({
        sortAt: event.updatedAt,
        item: {
          id: `event-${event.id}`,
          icon: "calendar-outline" as const,
          title: event.title,
          meta: `イベント ・ ${formatDateNote(event.eventDate)}`,
          value: EVENT_STAGE_LABELS[event.stage],
          onPress: () => router.push(`/events/${event.id}`)
        }
      }));

    const recentExpenses = expenses
      .filter((expense) => expense.oshiId === currentOshiId)
      .map((expense) => ({
        sortAt: expense.updatedAt,
        item: {
          id: `expense-${expense.id}`,
          icon: "wallet-outline" as const,
          title: EXPENSE_CATEGORY_LABELS[expense.category],
          meta: `${EXPENSE_ENTRY_TYPE_LABELS[expense.entryType]} ・ ${formatDateNote(expense.spentOn)}`,
          value:
            expense.entryType === "refund"
              ? `+${formatCurrency(expense.amount)}`
              : formatCurrency(expense.amount),
          onPress: expense.eventId
            ? () => router.push(`/events/${expense.eventId}/expense/${expense.id}/edit`)
            : undefined
        }
      }));

    const recentGoods = goodsItems
      .filter((item) => item.oshiId === currentOshiId)
      .map((item) => ({
        sortAt: item.updatedAt,
        item: {
          id: `goods-${item.id}`,
          icon: "bag-outline" as const,
          title: item.name,
          meta: `グッズ ・ ${GOODS_STATUS_LABELS[item.status]}`,
          value:
            typeof item.actualPrice === "number"
              ? formatCurrency(item.actualPrice)
              : typeof item.plannedPrice === "number"
                ? formatCurrency(item.plannedPrice)
                : undefined,
          onPress: item.eventId
            ? () => router.push(`/events/${item.eventId}/goods/${item.id}/edit`)
            : undefined
        }
      }));

    return [...recentEvents, ...recentExpenses, ...recentGoods]
      .sort((a, b) => b.sortAt.localeCompare(a.sortAt))
      .slice(0, 3)
      .map((record) => record.item);
  }, [currentOshiId, events, expenses, goodsItems]);

  const hasCurrentOshiEvents = scopedEvents.length > 0;
  const showFirstStepGuide = !currentOshi || !hasCurrentOshiEvents;

  return (
    <ScreenContainer contentStyle={styles.content}>
      <View style={styles.header}>
        <Text style={styles.screenTitle}>ホーム</Text>
        <Text style={styles.lead}>今日の推し活を確認しましょう</Text>
      </View>

      <CurrentOshiContextBar
        variant="strong"
        currentOshi={currentOshi}
        onPressSwitch={() => router.push("/oshi?returnTo=/")}
        switchLabel={currentOshi ? "推しを切替" : "推しを選ぶ"}
      />

      {showFirstStepGuide ? (
        <FirstStepGuideCard
          title={currentOshi ? "最初のイベントを登録しましょう" : "まずは推しを追加しましょう"}
          actionLabel={currentOshi ? "イベントを追加" : "推しを追加"}
          onPressAction={() => router.push(currentOshi ? "/events/new" : "/oshi/new?returnTo=/")}
        />
      ) : null}

      <HomeHeroSummary
        heading={heroContent.heading}
        primary={heroContent.primary}
        note={heroContent.note}
        isPrimaryCompact={!nextEvent}
      />

      <HomeMetricsStrip
        items={[
          { label: "支出", value: formatCurrency(monthlyExpenseTotal), icon: "wallet-outline" },
          { label: "イベント", value: `${monthlyEventCount}件`, icon: "calendar-outline" },
          { label: "購入済みグッズ", value: `${monthlyGoodsCount}件`, icon: "bag-outline" }
        ]}
      />

      {currentOshi && hasCurrentOshiEvents ? (
        <HomeQuickActions
          primaryAction="event"
          onAddEvent={() => router.push("/events/new")}
          onAddExpense={() => {
            if (!addTargetEvent) {
              router.push("/events/new");
              return;
            }
            router.push(`/events/${addTargetEvent.id}/expense/new`);
          }}
          onAddGoods={() => {
            if (!addTargetEvent) {
              router.push("/events/new");
              return;
            }
            router.push(`/events/${addTargetEvent.id}/goods/new`);
          }}
        />
      ) : null}

      <HomeRecentRecords
        items={recentRecords}
        emptyTitle="まだ記録がありません"
        emptyDescription={
          currentOshi
            ? "イベント・支出・グッズを追加するとここに表示されます"
            : "まずは推しを追加すると、記録をまとめて確認できます"
        }
      />

      {SHOW_MONETIZATION_FEATURES && !adsRemoved ? <FreePlanBannerAd /> : null}
    </ScreenContainer>
  );
}

const styles = StyleSheet.create({
  content: {
    paddingHorizontal: 20,
    paddingVertical: 18,
    gap: 16
  },
  header: {
    gap: 4
  },
  screenTitle: {
    ...uiTextStyles.screenTitle
  },
  lead: {
    ...uiTextStyles.helper,
    color: uiColors.textSubtle
  }
});

import { router } from "expo-router";
import { useMemo } from "react";
import { StyleSheet, Text } from "react-native";

import { FreePlanBannerAd } from "@/components/ads/FreePlanBannerAd";
import { HomeHeroSummary } from "@/components/home/HomeHeroSummary";
import { HomeMetricsStrip } from "@/components/home/HomeMetricsStrip";
import { HomeQuickActions } from "@/components/home/HomeQuickActions";
import { HomeUpcomingList } from "@/components/home/HomeUpcomingList";
import { CurrentOshiContextBar } from "@/components/ui/CurrentOshiContextBar";
import { FirstStepGuideCard } from "@/components/ui/FirstStepGuideCard";
import { ScreenContainer } from "@/components/ui/ScreenContainer";
import { useCurrentOshi } from "@/hooks/use-current-oshi";
import { useHomeSummary } from "@/hooks/use-home-summary";
import { usePlanEntitlements } from "@/hooks/use-plan-entitlements";
import { SHOW_MONETIZATION_FEATURES } from "@/lib/constants/release-mode";
import { formatCurrency } from "@/lib/formatters/currency";
import { toISODateString } from "@/lib/formatters/date";
import { selectDefaultEventForOshi } from "@/lib/selectors/event-selectors";
import { uiTextStyles } from "@/lib/theme/tokens";
import { useEventStore } from "@/store/event-store";
import { useGoodsStore } from "@/store/goods-store";
import { useOshiStore } from "@/store/oshi-store";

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
  const goodsItems = useGoodsStore((state) => state.goodsItems);
  const oshis = useOshiStore((state) => state.oshis);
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
        heading: "次のイベント",
        primary: "まだ予定はありません",
        note: "次の予定をつくりましょう"
      };
    }

    const dayDiff = getDayDiff(nextEvent.eventDate, todayKey);
    return {
      heading: "次のイベントまで",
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

  const upcomingItems = upcomingEvents.slice(0, 3).map((event) => ({
    id: event.id,
    eventDate: event.eventDate,
    title: event.title,
    oshiName: oshis.find((oshi) => oshi.id === event.oshiId)?.name,
    stage: event.stage,
    onPress: () => router.push(`/events/${event.id}`)
  }));

  const showFirstStepGuide = !currentOshi || scopedEvents.length === 0;

  return (
    <ScreenContainer contentStyle={styles.content}>
      <Text style={styles.screenTitle}>ホーム</Text>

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
          onPressAction={() => router.push(currentOshi ? "/events/new" : "/oshi/new")}
        />
      ) : null}

      <HomeHeroSummary
        heading={heroContent.heading}
        primary={heroContent.primary}
        note={heroContent.note}
        isPrimaryCompact={!nextEvent}
      />

      <HomeQuickActions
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

      <HomeUpcomingList items={upcomingItems} />

      <HomeMetricsStrip
        items={[
          { label: "イベント", value: `${monthlyEventCount}件` },
          { label: "支出", value: formatCurrency(monthlyExpenseTotal) },
          { label: "グッズ", value: `${monthlyGoodsCount}件` }
        ]}
      />

      {SHOW_MONETIZATION_FEATURES && !adsRemoved ? <FreePlanBannerAd /> : null}
    </ScreenContainer>
  );
}

const styles = StyleSheet.create({
  content: {
    paddingHorizontal: 20,
    paddingVertical: 18,
    gap: 18
  },
  screenTitle: {
    ...uiTextStyles.screenTitle
  }
});

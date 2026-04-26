import { router, Stack, useLocalSearchParams } from "expo-router";
import { useRef, useState } from "react";
import { Alert, ScrollView, View } from "react-native";

import { EventExpenseList } from "@/components/event/EventExpenseList";
import { EventExpenseSummaryCard } from "@/components/event/EventExpenseSummaryCard";
import { EventGoodsList } from "@/components/event/EventGoodsList";
import { EventHeaderCard } from "@/components/event/EventHeaderCard";
import { EventMemoCard } from "@/components/event/EventMemoCard";
import { EventQuickActions } from "@/components/event/EventQuickActions";
import { TicketProgressCard } from "@/components/event/TicketProgressCard";
import { AppButton } from "@/components/ui/AppButton";
import { EmptyState } from "@/components/ui/EmptyState";
import { ScreenContainer } from "@/components/ui/ScreenContainer";
import { useEventDetail } from "@/hooks/use-event-detail";
import { uiSpacing } from "@/lib/theme/tokens";

export default function EventDetailScreen() {
  const params = useLocalSearchParams<{ eventId: string }>();
  const eventId = params.eventId;
  const detail = useEventDetail(eventId);
  const scrollRef = useRef<ScrollView>(null);
  const [ticketSectionY, setTicketSectionY] = useState(0);

  const scrollToTicketSection = () => {
    scrollRef.current?.scrollTo({
      y: Math.max(0, ticketSectionY - uiSpacing.lg),
      animated: true
    });
  };

  const openNewExpense = () => router.push(`/events/${eventId}/expense/new`);
  const openNewGoods = () => router.push(`/events/${eventId}/goods/new`);

  if (!detail.event) {
    return (
      <ScreenContainer>
        <EmptyState
          title="イベントが見つかりません"
          description="一覧から別のイベントを選んでください。"
          variant="inline"
        />
      </ScreenContainer>
    );
  }

  return (
    <ScreenContainer scrollRef={scrollRef}>
      <Stack.Screen
        options={{
          headerRight: () => (
            <AppButton title="ホーム" onPress={() => router.replace("/")} variant="tertiary" compact />
          )
        }}
      />

      <EventHeaderCard
        event={detail.event}
        oshiName={detail.oshi?.name}
        ticketStatus={detail.ticketProgress?.status ?? "none"}
        totalCost={detail.totalCost}
      />

      <EventQuickActions
        onAddExpense={openNewExpense}
        onAddGoods={openNewGoods}
        onEditEvent={() => router.push(`/events/${eventId}/edit`)}
        onUpdateTicket={scrollToTicketSection}
        onDeleteEvent={() => {
          Alert.alert(
            "イベントを削除しますか？",
            "このイベントに紐づく支出・グッズ・チケット情報も削除されます。",
            [
              { text: "キャンセル", style: "cancel" },
              {
                text: "削除",
                style: "destructive",
                onPress: () => {
                  detail.removeEvent();
                  router.replace("/events");
                }
              }
            ]
          );
        }}
      />

      <View onLayout={(event) => setTicketSectionY(event.nativeEvent.layout.y)}>
        <TicketProgressCard
          stage={detail.event.stage}
          status={detail.ticketProgress?.status ?? "none"}
          note={detail.ticketProgress?.note}
          onChangeStage={detail.updateStage}
          onChangeStatus={detail.updateTicketStatus}
          onSaveNote={detail.updateTicketNote}
        />
      </View>

      <EventExpenseSummaryCard
        total={detail.expenseSummary.total}
        byCategory={detail.expenseSummary.byCategory}
      />

      <EventExpenseList
        expenses={detail.eventExpenses}
        onPressAdd={openNewExpense}
        onPressEdit={(expenseId) => router.push(`/events/${eventId}/expense/${expenseId}/edit`)}
        onPressDelete={(expenseId) => {
          Alert.alert("支出を削除しますか？", "この支出は元に戻せません。", [
            { text: "キャンセル", style: "cancel" },
            {
              text: "削除",
              style: "destructive",
              onPress: () => detail.removeExpense(expenseId)
            }
          ]);
        }}
      />

      <EventGoodsList
        items={detail.eventGoods}
        onPressAdd={openNewGoods}
        onPressEdit={(goodsId) => router.push(`/events/${eventId}/goods/${goodsId}/edit`)}
        onPressDelete={(goodsId) => {
          Alert.alert("グッズを削除しますか？", "このグッズは元に戻せません。", [
            { text: "キャンセル", style: "cancel" },
            {
              text: "削除",
              style: "destructive",
              onPress: () => detail.removeGoods(goodsId)
            }
          ]);
        }}
      />

      <EventMemoCard memo={detail.event.memo} onSave={detail.updateMemo} />
    </ScreenContainer>
  );
}

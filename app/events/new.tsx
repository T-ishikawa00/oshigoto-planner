import { router, Stack, useLocalSearchParams } from "expo-router";
import { useEffect, useState } from "react";
import { Alert } from "react-native";

import { EventFormFields } from "@/components/forms/EventFormFields";
import { AppButton } from "@/components/ui/AppButton";
import { EmptyState } from "@/components/ui/EmptyState";
import { ScreenContainer } from "@/components/ui/ScreenContainer";
import { UpgradePromptSheet } from "@/components/ui/UpgradePromptSheet";
import { useCurrentOshi } from "@/hooks/use-current-oshi";
import { usePlanEntitlements } from "@/hooks/use-plan-entitlements";
import { toISODateString } from "@/lib/formatters/date";
import { validateEventInput } from "@/lib/validators/event-validator";
import { useEventStore } from "@/store/event-store";
import { useTicketProgressStore } from "@/store/ticket-progress-store";
import { useUiStore } from "@/store/ui-store";
import type { EventStage, TicketStatus } from "@/types/domain";

const ISO_DATE_RE = /^\d{4}-\d{2}-\d{2}$/;

const resolveInitialEventDate = (dateParam: string | string[] | undefined): string => {
  const fallback = toISODateString(new Date());
  if (typeof dateParam !== "string" || !ISO_DATE_RE.test(dateParam)) {
    return fallback;
  }

  const [yearText, monthText, dayText] = dateParam.split("-");
  const parsed = new Date(Number(yearText), Number(monthText) - 1, Number(dayText));
  return toISODateString(parsed) === dateParam ? dateParam : fallback;
};

export default function NewEventScreen() {
  const { date } = useLocalSearchParams<{ date?: string }>();
  const { activeOshis, currentOshiId } = useCurrentOshi();
  const createEvent = useEventStore((state) => state.createEvent);
  const createInitialTicketProgress = useTicketProgressStore((state) => state.createInitialTicketProgress);
  const upsertTicketProgress = useTicketProgressStore((state) => state.upsertTicketProgress);
  const { canCreateMoreEvent } = usePlanEntitlements();
  const upgradePrompt = useUiStore((state) => state.upgradePrompt);
  const openUpgradePrompt = useUiStore((state) => state.openUpgradePrompt);
  const closeUpgradePrompt = useUiStore((state) => state.closeUpgradePrompt);

  const [title, setTitle] = useState("");
  const [oshiId, setOshiId] = useState(currentOshiId ?? activeOshis[0]?.id ?? "");
  const [eventDate, setEventDate] = useState(() => resolveInitialEventDate(date));
  const [venue, setVenue] = useState("");
  const [stage, setStage] = useState<EventStage>("watching");
  const [ticketStatus, setTicketStatus] = useState<TicketStatus>("none");
  const [memo, setMemo] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);

  useEffect(() => {
    if (activeOshis.length === 0) {
      setOshiId("");
      return;
    }
    if (!oshiId || !activeOshis.some((oshi) => oshi.id === oshiId)) {
      setOshiId(currentOshiId ?? activeOshis[0].id);
    }
  }, [activeOshis, currentOshiId, oshiId]);

  if (activeOshis.length === 0) {
    return (
      <ScreenContainer>
        <EmptyState title="推しが未登録です" description="先に推しを追加してからイベントを作成してください" />
        <AppButton title="推し追加へ" onPress={() => router.push("/oshi/new")} />
      </ScreenContainer>
    );
  }

  const onSubmit = () => {
    if (isSubmitting) {
      return;
    }
    const errors = validateEventInput({ title, oshiId, eventDate });
    if (errors.length > 0) {
      Alert.alert("入力エラー", errors.join("\n"));
      return;
    }
    if (!canCreateMoreEvent) {
      openUpgradePrompt("event_limit");
      return;
    }

    setIsSubmitting(true);
    const created = createEvent({
      oshiId,
      title,
      eventDate,
      venue,
      stage,
      memo
    });
    createInitialTicketProgress(created.id, "none");
    if (ticketStatus !== "none") {
      upsertTicketProgress(created.id, ticketStatus);
    }
    router.replace(`/events/${created.id}`);
  };

  return (
    <ScreenContainer>
      <Stack.Screen
        options={{
          headerRight: () => (
            <AppButton title="保存" onPress={onSubmit} variant="tertiary" compact disabled={isSubmitting} />
          )
        }}
      />
      <EventFormFields
        title={title}
        onChangeTitle={setTitle}
        oshiId={oshiId}
        onChangeOshiId={setOshiId}
        oshiOptions={activeOshis}
        eventDate={eventDate}
        onChangeEventDate={setEventDate}
        venue={venue}
        onChangeVenue={setVenue}
        stage={stage}
        onChangeStage={setStage}
        ticketStatus={ticketStatus}
        onChangeTicketStatus={setTicketStatus}
        memo={memo}
        onChangeMemo={setMemo}
      />

      <UpgradePromptSheet
        visible={upgradePrompt.isVisible}
        reason={upgradePrompt.reason}
        onClose={closeUpgradePrompt}
      />
    </ScreenContainer>
  );
}

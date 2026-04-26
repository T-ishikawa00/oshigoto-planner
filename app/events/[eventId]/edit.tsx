import { router, Stack, useLocalSearchParams } from "expo-router";
import { useEffect, useMemo, useState } from "react";
import { Alert } from "react-native";

import { EventFormFields } from "@/components/forms/EventFormFields";
import { AppButton } from "@/components/ui/AppButton";
import { EmptyState } from "@/components/ui/EmptyState";
import { ScreenContainer } from "@/components/ui/ScreenContainer";
import { selectTicketProgressByEventId } from "@/lib/selectors/event-selectors";
import { validateEventInput } from "@/lib/validators/event-validator";
import { useEventStore } from "@/store/event-store";
import { useOshiStore } from "@/store/oshi-store";
import { useTicketProgressStore } from "@/store/ticket-progress-store";
import type { EventStage, TicketStatus } from "@/types/domain";

export default function EditEventScreen() {
  const params = useLocalSearchParams<{ eventId: string }>();
  const eventId = params.eventId;
  const events = useEventStore((state) => state.events);
  const updateEvent = useEventStore((state) => state.updateEvent);
  const oshis = useOshiStore((state) => state.oshis);
  const ticketProgresses = useTicketProgressStore((state) => state.ticketProgresses);
  const upsertTicketProgress = useTicketProgressStore((state) => state.upsertTicketProgress);

  const event = events.find((item) => item.id === eventId);
  const activeOshis = useMemo(
    () => oshis.filter((oshi) => !oshi.isArchived).sort((a, b) => a.sortOrder - b.sortOrder),
    [oshis]
  );
  const oshiOptions = useMemo(() => {
    if (!event) {
      return activeOshis;
    }
    const current = oshis.find((oshi) => oshi.id === event.oshiId);
    if (!current) {
      return activeOshis;
    }
    return activeOshis.some((oshi) => oshi.id === current.id)
      ? activeOshis
      : [current, ...activeOshis];
  }, [activeOshis, event, oshis]);
  const ticket = event ? selectTicketProgressByEventId(ticketProgresses, event.id) : undefined;

  const [title, setTitle] = useState(event?.title ?? "");
  const [oshiId, setOshiId] = useState(event?.oshiId ?? activeOshis[0]?.id ?? "");
  const [eventDate, setEventDate] = useState(event?.eventDate ?? "");
  const [venue, setVenue] = useState(event?.venue ?? "");
  const [stage, setStage] = useState<EventStage>(event?.stage ?? "watching");
  const [ticketStatus, setTicketStatus] = useState<TicketStatus>(ticket?.status ?? "none");
  const [memo, setMemo] = useState(event?.memo ?? "");
  const [isSubmitting, setIsSubmitting] = useState(false);

  useEffect(() => {
    if (!oshiId && oshiOptions.length > 0) {
      setOshiId(oshiOptions[0].id);
    }
  }, [oshiId, oshiOptions]);

  if (!event) {
    return (
      <ScreenContainer>
        <EmptyState title="イベントが見つかりません" />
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

    setIsSubmitting(true);
    updateEvent(event.id, {
      oshiId,
      title,
      eventDate,
      venue,
      stage,
      memo
    });
    upsertTicketProgress(event.id, ticketStatus, ticket?.note);
    router.replace(`/events/${event.id}`);
  };

  return (
    <ScreenContainer>
      <Stack.Screen
        options={{
          headerRight: () => (
            <AppButton title="更新" onPress={onSubmit} variant="tertiary" compact disabled={isSubmitting} />
          )
        }}
      />
      <EventFormFields
        title={title}
        onChangeTitle={setTitle}
        oshiId={oshiId}
        onChangeOshiId={setOshiId}
        oshiOptions={oshiOptions}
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
    </ScreenContainer>
  );
}

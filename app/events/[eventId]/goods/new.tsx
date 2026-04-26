import { router, Stack, useLocalSearchParams } from "expo-router";
import { useState } from "react";
import { Alert } from "react-native";

import { GoodsFormFields } from "@/components/forms/GoodsFormFields";
import { AppButton } from "@/components/ui/AppButton";
import { EmptyState } from "@/components/ui/EmptyState";
import { ScreenContainer } from "@/components/ui/ScreenContainer";
import { validateGoodsInput } from "@/lib/validators/goods-validator";
import { useEventStore } from "@/store/event-store";
import { useGoodsStore } from "@/store/goods-store";
import type { GoodsStatus } from "@/types/domain";

export default function NewGoodsScreen() {
  const params = useLocalSearchParams<{ eventId: string }>();
  const eventId = params.eventId;
  const events = useEventStore((state) => state.events);
  const createGoodsItem = useGoodsStore((state) => state.createGoodsItem);
  const event = events.find((item) => item.id === eventId);

  const [name, setName] = useState("");
  const [status, setStatus] = useState<GoodsStatus>("planned");
  const [plannedPrice, setPlannedPrice] = useState<number | undefined>(undefined);
  const [actualPrice, setActualPrice] = useState<number | undefined>(undefined);
  const [note, setNote] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);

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
    const errors = validateGoodsInput({ name, status, plannedPrice, actualPrice });
    if (errors.length > 0) {
      Alert.alert("入力エラー", errors.join("\n"));
      return;
    }

    setIsSubmitting(true);
    createGoodsItem({
      oshiId: event.oshiId,
      eventId: event.id,
      name,
      status,
      plannedPrice,
      actualPrice,
      note
    });
    router.replace(`/events/${event.id}`);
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
      <GoodsFormFields
        name={name}
        onChangeName={setName}
        status={status}
        onChangeStatus={setStatus}
        plannedPrice={plannedPrice}
        onChangePlannedPrice={setPlannedPrice}
        actualPrice={actualPrice}
        onChangeActualPrice={setActualPrice}
        note={note}
        onChangeNote={setNote}
      />
    </ScreenContainer>
  );
}

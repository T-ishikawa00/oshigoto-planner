import { router, Stack, useLocalSearchParams } from "expo-router";
import { useState } from "react";
import { Alert } from "react-native";

import { GoodsFormFields } from "@/components/forms/GoodsFormFields";
import { AppButton } from "@/components/ui/AppButton";
import { EmptyState } from "@/components/ui/EmptyState";
import { ScreenContainer } from "@/components/ui/ScreenContainer";
import { validateGoodsInput } from "@/lib/validators/goods-validator";
import { useGoodsStore } from "@/store/goods-store";
import type { GoodsStatus } from "@/types/domain";

export default function EditGoodsScreen() {
  const params = useLocalSearchParams<{ eventId: string; goodsId: string }>();
  const eventId = params.eventId;
  const goodsId = params.goodsId;
  const goodsItems = useGoodsStore((state) => state.goodsItems);
  const updateGoodsItem = useGoodsStore((state) => state.updateGoodsItem);

  const goods = goodsItems.find((item) => item.id === goodsId && item.eventId === eventId);

  const [name, setName] = useState(goods?.name ?? "");
  const [status, setStatus] = useState<GoodsStatus>(goods?.status ?? "planned");
  const [plannedPrice, setPlannedPrice] = useState<number | undefined>(goods?.plannedPrice);
  const [actualPrice, setActualPrice] = useState<number | undefined>(goods?.actualPrice);
  const [note, setNote] = useState(goods?.note ?? "");
  const [isSubmitting, setIsSubmitting] = useState(false);

  if (!goods) {
    return (
      <ScreenContainer>
        <EmptyState title="グッズが見つかりません" />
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
    updateGoodsItem(goods.id, {
      name,
      status,
      plannedPrice,
      actualPrice,
      note
    });
    router.replace(`/events/${eventId}`);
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

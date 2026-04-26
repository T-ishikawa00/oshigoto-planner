import { useEffect, useState } from "react";
import { StyleSheet, View } from "react-native";

import { AppButton } from "@/components/ui/AppButton";
import { AppTextInput } from "@/components/ui/AppTextInput";
import { SectionBlock } from "@/components/ui/SectionBlock";
import { uiSpacing } from "@/lib/theme/tokens";

type Props = {
  memo?: string;
  onSave: (memo: string) => void;
};

export const EventMemoCard = ({ memo, onSave }: Props) => {
  const [draftMemo, setDraftMemo] = useState(memo ?? "");

  useEffect(() => {
    setDraftMemo(memo ?? "");
  }, [memo]);

  return (
    <SectionBlock title="メモ" tone="plain">
      <AppTextInput
        label="イベントメモ"
        value={draftMemo}
        onChangeText={setDraftMemo}
        placeholder="現地メモや次回への改善点を記録できます"
        multiline
      />
      <View style={styles.actions}>
        <AppButton title="保存" variant="tertiary" compact onPress={() => onSave(draftMemo)} />
      </View>
    </SectionBlock>
  );
};

const styles = StyleSheet.create({
  actions: {
    flexDirection: "row",
    justifyContent: "flex-end",
    marginTop: uiSpacing.xs
  }
});

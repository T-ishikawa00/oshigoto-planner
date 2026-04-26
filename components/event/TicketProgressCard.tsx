import { useEffect, useState } from "react";
import { StyleSheet, View } from "react-native";

import { AppButton } from "@/components/ui/AppButton";
import { AppSelect } from "@/components/ui/AppSelect";
import { AppTextInput } from "@/components/ui/AppTextInput";
import { SectionBlock } from "@/components/ui/SectionBlock";
import { EVENT_STAGE_LABELS, TICKET_STATUS_LABELS } from "@/lib/constants/display-labels";
import { uiSpacing } from "@/lib/theme/tokens";
import { EVENT_STAGES, TICKET_STATUSES, type EventStage, type TicketStatus } from "@/types/domain";

type Props = {
  stage: EventStage;
  status: TicketStatus;
  note?: string;
  onChangeStage: (stage: EventStage) => void;
  onChangeStatus: (status: TicketStatus) => void;
  onSaveNote: (note: string) => void;
};

export const TicketProgressCard = ({
  stage,
  status,
  note,
  onChangeStage,
  onChangeStatus,
  onSaveNote
}: Props) => {
  const [draftNote, setDraftNote] = useState(note ?? "");

  useEffect(() => {
    setDraftNote(note ?? "");
  }, [note]);

  return (
    <SectionBlock title="進行管理" tone="plain">
      <AppSelect
        label="イベント進行"
        value={stage}
        options={EVENT_STAGES.map((item) => ({ value: item, label: EVENT_STAGE_LABELS[item] }))}
        onChange={onChangeStage}
      />
      <AppSelect
        label="チケット状態"
        value={status}
        options={TICKET_STATUSES.map((item) => ({ value: item, label: TICKET_STATUS_LABELS[item] }))}
        onChange={onChangeStatus}
      />
      <AppTextInput
        label="メモ"
        value={draftNote}
        onChangeText={setDraftNote}
        placeholder="申込URL・支払期限・当日情報など"
        multiline
      />
      <View style={styles.actions}>
        <AppButton title="進行メモを保存" variant="tertiary" compact onPress={() => onSaveNote(draftNote)} />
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

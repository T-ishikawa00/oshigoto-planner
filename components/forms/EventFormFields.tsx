import { AppDateInput } from "@/components/ui/AppDateInput";
import { AppSelect } from "@/components/ui/AppSelect";
import { AppTextInput } from "@/components/ui/AppTextInput";
import {
  EVENT_STAGE_LABELS,
  TICKET_STATUS_LABELS
} from "@/lib/constants/display-labels";
import {
  EVENT_STAGES,
  TICKET_STATUSES,
  type EntityId,
  type EventStage,
  type Oshi,
  type TicketStatus
} from "@/types/domain";

type Props = {
  title: string;
  onChangeTitle: (value: string) => void;
  oshiId: EntityId;
  onChangeOshiId: (value: EntityId) => void;
  oshiOptions: Oshi[];
  eventDate: string;
  onChangeEventDate: (value: string) => void;
  venue: string;
  onChangeVenue: (value: string) => void;
  stage: EventStage;
  onChangeStage: (value: EventStage) => void;
  ticketStatus: TicketStatus;
  onChangeTicketStatus: (value: TicketStatus) => void;
  memo: string;
  onChangeMemo: (value: string) => void;
};

export const EventFormFields = ({
  title,
  onChangeTitle,
  oshiId,
  onChangeOshiId,
  oshiOptions,
  eventDate,
  onChangeEventDate,
  venue,
  onChangeVenue,
  stage,
  onChangeStage,
  ticketStatus,
  onChangeTicketStatus,
  memo,
  onChangeMemo
}: Props) => (
  <>
    <AppTextInput label="イベント名 *" value={title} onChangeText={onChangeTitle} />
    <AppSelect
      label="推し *"
      value={oshiId}
      options={oshiOptions.map((oshi) => ({ value: oshi.id, label: oshi.name }))}
      onChange={onChangeOshiId}
    />
    <AppDateInput label="日付 *" value={eventDate} onChangeValue={onChangeEventDate} />
    <AppTextInput label="会場" value={venue} onChangeText={onChangeVenue} />
    <AppSelect
      label="イベント進行"
      value={stage}
      options={EVENT_STAGES.map((item) => ({ value: item, label: EVENT_STAGE_LABELS[item] }))}
      onChange={onChangeStage}
    />
    <AppSelect
      label="チケット状況"
      value={ticketStatus}
      options={TICKET_STATUSES.map((item) => ({ value: item, label: TICKET_STATUS_LABELS[item] }))}
      onChange={onChangeTicketStatus}
    />
    <AppTextInput label="メモ" value={memo} onChangeText={onChangeMemo} multiline />
  </>
);

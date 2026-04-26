import type { EntityId, ISODateString } from "@/types/domain";

export type EventFormInput = {
  title: string;
  oshiId: EntityId;
  eventDate: ISODateString;
};

const ISO_DATE_RE = /^\d{4}-\d{2}-\d{2}$/;

export const validateEventInput = (input: EventFormInput): string[] => {
  const errors: string[] = [];

  if (!input.title.trim()) {
    errors.push("イベント名は必須です");
  }
  if (!input.oshiId) {
    errors.push("推しを選択してください");
  }
  if (!ISO_DATE_RE.test(input.eventDate)) {
    errors.push("日付はYYYY-MM-DD形式で入力してください");
  }

  return errors;
};

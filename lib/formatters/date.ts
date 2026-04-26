import type { ISODateString } from "@/types/domain";

const pad = (value: number): string => String(value).padStart(2, "0");

export const toISODateString = (date: Date): ISODateString => {
  const y = date.getFullYear();
  const m = pad(date.getMonth() + 1);
  const d = pad(date.getDate());
  return `${y}-${m}-${d}`;
};

export const getCurrentMonthKey = (date = new Date()): string => {
  const y = date.getFullYear();
  const m = pad(date.getMonth() + 1);
  return `${y}-${m}`;
};

export const formatDateLabel = (value: ISODateString): string => {
  if (!value) {
    return "-";
  }
  const [y, m, d] = value.split("-");
  if (!y || !m || !d) {
    return value;
  }
  return `${y}/${m}/${d}`;
};

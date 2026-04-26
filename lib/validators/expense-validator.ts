import type {
  ExpenseCategory,
  ExpenseEntryType,
  ISODateString
} from "@/types/domain";

const ISO_DATE_RE = /^\d{4}-\d{2}-\d{2}$/;

export type ExpenseFormInput = {
  amount: number;
  category: ExpenseCategory;
  spentOn: ISODateString;
  entryType: ExpenseEntryType;
};

export const validateExpenseInput = (input: ExpenseFormInput): string[] => {
  const errors: string[] = [];

  if (!Number.isFinite(input.amount)) {
    errors.push("金額を入力してください");
  } else if (input.amount < 0) {
    errors.push("金額に負数は使えません");
  }
  if (!input.category) {
    errors.push("カテゴリを選択してください");
  }
  if (!ISO_DATE_RE.test(input.spentOn)) {
    errors.push("日付はYYYY-MM-DD形式で入力してください");
  }
  if (!input.entryType) {
    errors.push("種別を選択してください");
  }

  return errors;
};

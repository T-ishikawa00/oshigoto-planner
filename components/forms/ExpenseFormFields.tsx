import { AppDateInput } from "@/components/ui/AppDateInput";
import { AppNumberInput } from "@/components/ui/AppNumberInput";
import { AppSelect } from "@/components/ui/AppSelect";
import { AppTextInput } from "@/components/ui/AppTextInput";
import {
  EXPENSE_CATEGORY_LABELS,
  EXPENSE_ENTRY_TYPE_LABELS
} from "@/lib/constants/display-labels";
import {
  EXPENSE_CATEGORIES,
  EXPENSE_ENTRY_TYPES,
  type ExpenseCategory,
  type ExpenseEntryType
} from "@/types/domain";

type Props = {
  amount?: number;
  onChangeAmount: (value?: number) => void;
  category: ExpenseCategory;
  onChangeCategory: (value: ExpenseCategory) => void;
  spentOn: string;
  onChangeSpentOn: (value: string) => void;
  entryType: ExpenseEntryType;
  onChangeEntryType: (value: ExpenseEntryType) => void;
  note: string;
  onChangeNote: (value: string) => void;
};

export const ExpenseFormFields = ({
  amount,
  onChangeAmount,
  category,
  onChangeCategory,
  spentOn,
  onChangeSpentOn,
  entryType,
  onChangeEntryType,
  note,
  onChangeNote
}: Props) => (
  <>
    <AppNumberInput label="金額 *" value={amount} onChangeValue={onChangeAmount} placeholder="10000" />
    <AppSelect
      label="カテゴリ *"
      value={category}
      options={EXPENSE_CATEGORIES.map((item) => ({ value: item, label: EXPENSE_CATEGORY_LABELS[item] }))}
      onChange={onChangeCategory}
    />
    <AppDateInput label="日付 *" value={spentOn} onChangeValue={onChangeSpentOn} />
    <AppSelect
      label="種別 *"
      value={entryType}
      options={EXPENSE_ENTRY_TYPES.map((item) => ({
        value: item,
        label: EXPENSE_ENTRY_TYPE_LABELS[item]
      }))}
      onChange={onChangeEntryType}
    />
    <AppTextInput label="メモ" value={note} onChangeText={onChangeNote} multiline />
  </>
);

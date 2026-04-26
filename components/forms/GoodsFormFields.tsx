import { AppNumberInput } from "@/components/ui/AppNumberInput";
import { AppSelect } from "@/components/ui/AppSelect";
import { AppTextInput } from "@/components/ui/AppTextInput";
import { GOODS_STATUS_LABELS } from "@/lib/constants/display-labels";
import { GOODS_STATUSES, type GoodsStatus } from "@/types/domain";

type Props = {
  name: string;
  onChangeName: (value: string) => void;
  status: GoodsStatus;
  onChangeStatus: (value: GoodsStatus) => void;
  plannedPrice?: number;
  onChangePlannedPrice: (value?: number) => void;
  actualPrice?: number;
  onChangeActualPrice: (value?: number) => void;
  note: string;
  onChangeNote: (value: string) => void;
};

export const GoodsFormFields = ({
  name,
  onChangeName,
  status,
  onChangeStatus,
  plannedPrice,
  onChangePlannedPrice,
  actualPrice,
  onChangeActualPrice,
  note,
  onChangeNote
}: Props) => (
  <>
    <AppTextInput label="グッズ名 *" value={name} onChangeText={onChangeName} />
    <AppSelect
      label="ステータス *"
      value={status}
      options={GOODS_STATUSES.map((item) => ({ value: item, label: GOODS_STATUS_LABELS[item] }))}
      onChange={onChangeStatus}
    />
    <AppNumberInput
      label="予定価格"
      value={plannedPrice}
      onChangeValue={onChangePlannedPrice}
      placeholder="0"
    />
    <AppNumberInput
      label="購入価格"
      value={actualPrice}
      onChangeValue={onChangeActualPrice}
      placeholder="0"
    />
    <AppTextInput label="メモ" value={note} onChangeText={onChangeNote} multiline />
  </>
);

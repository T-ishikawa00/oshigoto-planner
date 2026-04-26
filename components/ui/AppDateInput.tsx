import { AppTextInput } from "@/components/ui/AppTextInput";

type Props = {
  label: string;
  value: string;
  onChangeValue: (value: string) => void;
};

export const AppDateInput = ({ label, value, onChangeValue }: Props) => (
  <AppTextInput
    label={label}
    value={value}
    onChangeText={onChangeValue}
    placeholder="YYYY-MM-DD"
  />
);

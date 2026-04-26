import { useMemo } from "react";

import { AppTextInput } from "@/components/ui/AppTextInput";

type Props = {
  label: string;
  value?: number;
  onChangeValue: (value?: number) => void;
  placeholder?: string;
};

export const AppNumberInput = ({ label, value, onChangeValue, placeholder }: Props) => {
  const textValue = useMemo(() => (typeof value === "number" ? String(value) : ""), [value]);

  return (
    <AppTextInput
      label={label}
      value={textValue}
      onChangeText={(text) => {
        const normalized = text.replace(/[^\d]/g, "");
        if (!normalized) {
          onChangeValue(undefined);
          return;
        }
        onChangeValue(Number(normalized));
      }}
      placeholder={placeholder}
      keyboardType="numeric"
    />
  );
};

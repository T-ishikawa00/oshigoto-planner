export type OshiFormInput = {
  name: string;
};

export const validateOshiInput = (input: OshiFormInput): string[] => {
  const errors: string[] = [];
  if (!input.name.trim()) {
    errors.push("推し名は必須です");
  }
  if (input.name.trim().length > 60) {
    errors.push("推し名は60文字以内で入力してください");
  }
  return errors;
};

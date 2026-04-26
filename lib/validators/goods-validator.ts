import type { GoodsStatus } from "@/types/domain";

export type GoodsFormInput = {
  name: string;
  status: GoodsStatus;
  plannedPrice?: number;
  actualPrice?: number;
};

const isNegative = (value?: number): boolean =>
  typeof value === "number" && value < 0;

export const validateGoodsInput = (input: GoodsFormInput): string[] => {
  const errors: string[] = [];

  if (!input.name.trim()) {
    errors.push("商品名は必須です");
  }
  if (!input.status) {
    errors.push("ステータスを選択してください");
  }
  if (isNegative(input.plannedPrice) || isNegative(input.actualPrice)) {
    errors.push("価格に負数は使えません");
  }

  return errors;
};

import type { PlanState } from "@/types/domain";

export type EffectivePlan = "free" | "pro" | "premium";

export type PlanFeature = {
  name: string;
  free: string;
  pro: string;
  premium: string;
};

export type PlanRow = {
  key: EffectivePlan;
  title: string;
  subtitle: string;
};

export type PlanSnapshot = PlanState & {
  effectivePlan: EffectivePlan;
};

import { StyleSheet, Text, View } from "react-native";

import { Badge } from "@/components/ui/Badge";
import { PLAN_LABELS, PREMIUM_STATUS_LABELS } from "@/lib/constants/display-labels";
import { uiColors, uiRadii, uiSpacing, uiTextStyles } from "@/lib/theme/tokens";
import type { PlanState } from "@/types/domain";
import type { EffectivePlan } from "@/types/plan";

type Props = {
  planState: PlanState;
  effectivePlan: EffectivePlan;
};

const getPlanStatusLabel = (planState: PlanState, effectivePlan: EffectivePlan) => {
  if (effectivePlan === "pro") {
    return "買い切り有効";
  }

  if (effectivePlan === "premium") {
    return PREMIUM_STATUS_LABELS[planState.premiumStatus];
  }

  return "Free";
};

export const CurrentPlanCard = ({ planState, effectivePlan }: Props) => {
  const statusLabel = getPlanStatusLabel(planState, effectivePlan);

  return (
    <View style={styles.container}>
      <Text style={styles.title}>現在のプラン</Text>
      <View style={styles.row}>
        <Badge label={PLAN_LABELS[effectivePlan]} />
        <Text style={styles.meta}>{`状態: ${statusLabel}`}</Text>
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    backgroundColor: uiColors.surface,
    borderWidth: 1,
    borderColor: uiColors.border,
    borderRadius: uiRadii.card,
    padding: uiSpacing.md,
    gap: uiSpacing.xs
  },
  title: {
    ...uiTextStyles.helper,
    fontWeight: "600"
  },
  row: {
    flexDirection: "row",
    alignItems: "center",
    gap: uiSpacing.xs,
    flexWrap: "wrap"
  },
  meta: {
    ...uiTextStyles.helper
  }
});

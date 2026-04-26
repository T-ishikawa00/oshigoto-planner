import { StyleSheet, Text } from "react-native";

import { DevPlanControls } from "@/components/dev/DevPlanControls";
import { CurrentPlanCard } from "@/components/settings/CurrentPlanCard";
import { PlanComparisonCard } from "@/components/settings/PlanComparisonCard";
import { ScreenContainer } from "@/components/ui/ScreenContainer";
import { usePlanEntitlements } from "@/hooks/use-plan-entitlements";
import { uiTextStyles } from "@/lib/theme/tokens";
import { usePlanStore } from "@/store/plan-store";

export default function PlanScreen() {
  const planState = usePlanStore((state) => state.planState);
  const { effectivePlan } = usePlanEntitlements();

  return (
    <ScreenContainer>
      <Text style={styles.screenTitle}>プラン</Text>

      <CurrentPlanCard planState={planState} effectivePlan={effectivePlan} />
      <PlanComparisonCard />
      {__DEV__ ? <DevPlanControls /> : null}
    </ScreenContainer>
  );
}

const styles = StyleSheet.create({
  screenTitle: {
    ...uiTextStyles.screenTitle
  }
});

import { StyleSheet, Text } from "react-native";

import { DevPlanControls } from "@/components/dev/DevPlanControls";
import { CurrentPlanCard } from "@/components/settings/CurrentPlanCard";
import { PlanComparisonCard } from "@/components/settings/PlanComparisonCard";
import { ScreenContainer } from "@/components/ui/ScreenContainer";
import { SectionBlock } from "@/components/ui/SectionBlock";
import { usePlanEntitlements } from "@/hooks/use-plan-entitlements";
import {
  SHOW_DEV_PLAN_CONTROLS,
  SHOW_MONETIZATION_FEATURES
} from "@/lib/constants/release-mode";
import { uiTextStyles } from "@/lib/theme/tokens";
import { usePlanStore } from "@/store/plan-store";

export default function PlanScreen() {
  const planState = usePlanStore((state) => state.planState);
  const { effectivePlan } = usePlanEntitlements();

  if (!SHOW_MONETIZATION_FEATURES) {
    return (
      <ScreenContainer>
        <Text style={styles.screenTitle}>利用状況</Text>
        <SectionBlock title="利用できる機能" tone="plain">
          <Text style={styles.description}>
            推し、イベント、支出、グッズ、チケット状態を端末内で管理できます。
          </Text>
        </SectionBlock>
      </ScreenContainer>
    );
  }

  return (
    <ScreenContainer>
      <Text style={styles.screenTitle}>プラン</Text>

      <CurrentPlanCard planState={planState} effectivePlan={effectivePlan} />
      <PlanComparisonCard />
      {SHOW_DEV_PLAN_CONTROLS && __DEV__ ? <DevPlanControls /> : null}
    </ScreenContainer>
  );
}

const styles = StyleSheet.create({
  screenTitle: {
    ...uiTextStyles.screenTitle
  },
  description: {
    ...uiTextStyles.body
  }
});

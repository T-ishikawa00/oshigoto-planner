import { Alert, StyleSheet, Text, View } from "react-native";

import { AppButton } from "@/components/ui/AppButton";
import { SectionBlock } from "@/components/ui/SectionBlock";
import { usePlanEntitlements } from "@/hooks/use-plan-entitlements";
import { uiColors, uiTextStyles } from "@/lib/theme/tokens";
import { usePlanStore } from "@/store/plan-store";

export const DevPlanControls = () => {
  const planState = usePlanStore((state) => state.planState);
  const purchaseProLifetime = usePlanStore((state) => state.purchaseProLifetime);
  const startPremiumTrial = usePlanStore((state) => state.startPremiumTrial);
  const resetToFree = usePlanStore((state) => state.resetToFree);
  const restorePurchases = usePlanStore((state) => state.restorePurchases);
  const { effectivePlan } = usePlanEntitlements();

  return (
    <SectionBlock
      title="開発用テスト操作"
      subtitle="検証専用です。本番課金SDKの実装は含みません。"
      tone="support"
    >
      <Text style={styles.stateText}>
        {`planState: hasProLifetime=${planState.hasProLifetime ? "true" : "false"} / premiumStatus=${planState.premiumStatus} / effectivePlan=${effectivePlan}`}
      </Text>

      <View style={styles.actions}>
        <AppButton
          title="Free に戻す（テスト）"
          variant="secondary"
          onPress={() => {
            resetToFree();
            Alert.alert("反映しました", "Free 状態に戻しました。");
          }}
        />

        <AppButton
          title="Premium トライアル開始（テスト）"
          variant="secondary"
          onPress={() => {
            resetToFree();
            startPremiumTrial();
            Alert.alert("反映しました", "Premium トライアル状態にしました。");
          }}
        />

        <AppButton
          title="Pro を有効化（テスト）"
          onPress={() => {
            resetToFree();
            purchaseProLifetime();
            Alert.alert("反映しました", "Pro をテスト状態で有効化しました。");
          }}
        />

        <AppButton
          title="購入状態を復元（テスト）"
          variant="tertiary"
          onPress={() => {
            restorePurchases();
            Alert.alert("反映しました", "購入状態をテストとして復元しました。");
          }}
        />
      </View>
    </SectionBlock>
  );
};

const styles = StyleSheet.create({
  actions: {
    gap: 8
  },
  stateText: {
    ...uiTextStyles.note,
    color: uiColors.textSubtle
  }
});

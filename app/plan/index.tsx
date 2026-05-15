import { useState } from "react";
import { StyleSheet, Text, View } from "react-native";

import { DevPlanControls } from "@/components/dev/DevPlanControls";
import { CurrentPlanCard } from "@/components/settings/CurrentPlanCard";
import { PlanComparisonCard } from "@/components/settings/PlanComparisonCard";
import { AppButton } from "@/components/ui/AppButton";
import { ScreenContainer } from "@/components/ui/ScreenContainer";
import { SectionBlock } from "@/components/ui/SectionBlock";
import { usePlanEntitlements } from "@/hooks/use-plan-entitlements";
import { useRevenueCat } from "@/hooks/use-revenuecat";
import { useTrackingTransparency } from "@/hooks/use-tracking-transparency";
import { REVENUECAT_PACKAGES, type RevenueCatPackageId } from "@/lib/constants/iap-products";
import {
  SHOW_DEV_PLAN_CONTROLS,
  SHOW_MONETIZATION_FEATURES
} from "@/lib/constants/release-mode";
import { uiColors, uiSpacing, uiTextStyles } from "@/lib/theme/tokens";
import { usePlanStore } from "@/store/plan-store";
import type { PlanPackageSnapshot } from "@/types/plan";

type PendingAction = RevenueCatPackageId | "restore";

const findPlanPackage = (
  packages: PlanPackageSnapshot[],
  packageIdentifier: RevenueCatPackageId
): PlanPackageSnapshot | null =>
  packages.find((planPackage) => planPackage.identifier === packageIdentifier) ?? null;

const getPurchaseButtonTitle = (
  label: string,
  planPackage: PlanPackageSnapshot | null
): string => {
  if (!planPackage) {
    return `${label}（商品情報未取得）`;
  }
  if (planPackage.priceLabel) {
    return `${label}（${planPackage.priceLabel}）`;
  }
  return label;
};

export default function PlanScreen() {
  const planState = usePlanStore((state) => state.planState);
  const trackingTransparency = useTrackingTransparency();
  const { effectivePlan } = usePlanEntitlements();
  const {
    offerings,
    isConfigured,
    isInitialized,
    isLoading,
    error,
    purchase,
    restore
  } = useRevenueCat({ autoRefresh: trackingTransparency.hasResolved });
  const [pendingAction, setPendingAction] = useState<PendingAction | null>(null);

  const availablePackages = offerings.current?.packages ?? [];
  const premiumMonthlyPackage = findPlanPackage(availablePackages, REVENUECAT_PACKAGES.monthly);
  const proLifetimePackage = findPlanPackage(availablePackages, REVENUECAT_PACKAGES.lifetime);

  const hasFetchedOfferings =
    offerings.lastFetchedAt !== null && offerings.lastFetchedAt !== undefined;
  const isBusy = isLoading || pendingAction !== null;
  const canPurchasePremium = isConfigured && premiumMonthlyPackage !== null && !isBusy;
  const canPurchasePro = isConfigured && proLifetimePackage !== null && !isBusy;
  const canRestore = isConfigured && !isBusy;

  let purchaseStatusText = "商品情報を取得済みです。";
  if (pendingAction === "restore") {
    purchaseStatusText = "購入履歴を復元しています。";
  } else if (pendingAction) {
    purchaseStatusText = "購入処理を実行しています。";
  } else if (!isInitialized || (isLoading && !hasFetchedOfferings)) {
    purchaseStatusText = "商品情報を取得しています。";
  } else if (error) {
    purchaseStatusText = "購入情報の取得または処理に失敗しました。";
  } else if (!isConfigured) {
    purchaseStatusText = "現在、購入機能を確認できません。";
  } else if (!offerings.current) {
    purchaseStatusText = "商品情報を取得できません。";
  }

  const handlePurchase = async (packageIdentifier: RevenueCatPackageId) => {
    if (pendingAction !== null) {
      return;
    }

    setPendingAction(packageIdentifier);
    try {
      await purchase({
        packageIdentifier,
        offeringIdentifier: offerings.current?.identifier
      });
    } finally {
      setPendingAction(null);
    }
  };

  const handleRestore = async () => {
    if (pendingAction !== null) {
      return;
    }

    setPendingAction("restore");
    try {
      await restore();
    } finally {
      setPendingAction(null);
    }
  };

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
      <SectionBlock title="購入" subtitle={purchaseStatusText}>
        <View style={styles.purchaseActions}>
          <AppButton
            title={
              pendingAction === REVENUECAT_PACKAGES.monthly
                ? "Premium月額を購入中"
                : getPurchaseButtonTitle("Premium月額を購入", premiumMonthlyPackage)
            }
            onPress={() => {
              void handlePurchase(REVENUECAT_PACKAGES.monthly);
            }}
            disabled={!canPurchasePremium}
            fullWidth
          />
          <AppButton
            title={
              pendingAction === REVENUECAT_PACKAGES.lifetime
                ? "Pro買い切りを購入中"
                : getPurchaseButtonTitle("Pro買い切りを購入", proLifetimePackage)
            }
            onPress={() => {
              void handlePurchase(REVENUECAT_PACKAGES.lifetime);
            }}
            disabled={!canPurchasePro}
            fullWidth
          />
          <AppButton
            title={pendingAction === "restore" ? "購入を復元中" : "購入を復元"}
            onPress={() => {
              void handleRestore();
            }}
            disabled={!canRestore}
            variant="secondary"
            fullWidth
          />
        </View>
        {error ? <Text style={styles.errorText}>購入状態を確認できませんでした。</Text> : null}
        {__DEV__ && error ? <Text style={styles.errorDetail}>{error.message}</Text> : null}
      </SectionBlock>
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
  },
  purchaseActions: {
    gap: uiSpacing.sm
  },
  errorText: {
    ...uiTextStyles.helper,
    color: uiColors.dangerText
  },
  errorDetail: {
    ...uiTextStyles.note,
    color: uiColors.textSubtle
  }
});

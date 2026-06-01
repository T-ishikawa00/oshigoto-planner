import { useState } from "react";
import { Linking, StyleSheet, Text, View } from "react-native";

import { DevPlanControls } from "@/components/dev/DevPlanControls";
import { CurrentPlanCard } from "@/components/settings/CurrentPlanCard";
import { PlanComparisonCard } from "@/components/settings/PlanComparisonCard";
import { AppButton } from "@/components/ui/AppButton";
import { ScreenContainer } from "@/components/ui/ScreenContainer";
import { SectionBlock } from "@/components/ui/SectionBlock";
import { usePlanEntitlements } from "@/hooks/use-plan-entitlements";
import { useRevenueCat } from "@/hooks/use-revenuecat";
import { REVENUECAT_PACKAGES, type RevenueCatPackageId } from "@/lib/constants/iap-products";
import {
  SHOW_DEV_PLAN_CONTROLS,
  SHOW_MONETIZATION_FEATURES
} from "@/lib/constants/release-mode";
import { PRIVACY_POLICY_URL, TERMS_URL } from "@/lib/constants/support-links";
import { uiColors, uiSpacing, uiTextStyles } from "@/lib/theme/tokens";
import { usePlanStore } from "@/store/plan-store";
import type { PlanPackageSnapshot } from "@/types/plan";

type PendingAction = RevenueCatPackageId | "restore";

type PremiumPurchaseOption = {
  packageIdentifier: RevenueCatPackageId;
  title: string;
  priceText: string;
  benefitText: string;
  buttonLabel: string;
};

const premiumPurchaseOptions: PremiumPurchaseOption[] = [
  {
    packageIdentifier: REVENUECAT_PACKAGES.monthly,
    title: "Premium 月額",
    priceText: "300円/月",
    benefitText: "広告非表示・登録上限の拡張",
    buttonLabel: "Premium月額を購入"
  },
  {
    packageIdentifier: REVENUECAT_PACKAGES.annual,
    title: "Premium 年額",
    priceText: "3,000円/年",
    benefitText: "月額と同じ機能・年額は2か月分お得",
    buttonLabel: "Premium年額を購入"
  }
];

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

const openExternalUrl = (url: string) => {
  void Linking.openURL(url);
};

export default function PlanScreen() {
  const planState = usePlanStore((state) => state.planState);
  const { effectivePlan } = usePlanEntitlements();
  const {
    offerings,
    isConfigured,
    isInitialized,
    isLoading,
    error,
    purchase,
    restore
  } = useRevenueCat({ autoRefresh: true });
  const [pendingAction, setPendingAction] = useState<PendingAction | null>(null);

  const availablePackages = offerings.current?.packages ?? [];
  const premiumMonthlyPackage = findPlanPackage(availablePackages, REVENUECAT_PACKAGES.monthly);
  const premiumAnnualPackage = findPlanPackage(availablePackages, REVENUECAT_PACKAGES.annual);

  const hasFetchedOfferings =
    offerings.lastFetchedAt !== null && offerings.lastFetchedAt !== undefined;
  const isBusy = isLoading || pendingAction !== null;
  const isPaidPlan = effectivePlan !== "free";
  const canPurchasePackage = (planPackage: PlanPackageSnapshot | null) =>
    !isPaidPlan && isConfigured && planPackage !== null && !isBusy;
  const canRestore = isConfigured && !isBusy;
  const premiumSectionSubtitle =
    effectivePlan === "premium"
      ? "Premium利用中です。購入済みプランの管理はApp Storeで行います"
      : effectivePlan === "pro"
        ? "既存Pro利用中のため、Premium購入は不要です"
        : "自動更新サブスクリプションです";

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
  } else if (!premiumMonthlyPackage || !premiumAnnualPackage) {
    purchaseStatusText = "Premium月額または年額の商品情報を取得できません。";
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
      <SectionBlock title="Premium" subtitle={premiumSectionSubtitle}>
        <View style={styles.planList}>
          {premiumPurchaseOptions.map((option) => {
            const planPackage = findPlanPackage(availablePackages, option.packageIdentifier);
            const isPending = pendingAction === option.packageIdentifier;
            const paidPlanButtonTitle =
              effectivePlan === "premium" ? "Premium利用中" : "Pro利用中のため購入不要";

            return (
              <View key={option.packageIdentifier} style={styles.planOption}>
                <View style={styles.planHeader}>
                  <Text style={styles.planTitle}>{option.title}</Text>
                  <Text style={styles.planPrice}>{option.priceText}</Text>
                </View>
                <Text style={styles.planBenefit}>{option.benefitText}</Text>
                <AppButton
                  title={
                    isPaidPlan
                      ? paidPlanButtonTitle
                      : isPending
                      ? `${option.title}を購入中`
                      : getPurchaseButtonTitle(option.buttonLabel, planPackage)
                  }
                  onPress={() => {
                    void handlePurchase(option.packageIdentifier);
                  }}
                  disabled={!canPurchasePackage(planPackage)}
                  fullWidth
                />
              </View>
            );
          })}
        </View>
        <View style={styles.benefitList}>
          <Text style={styles.benefit}>・広告非表示</Text>
          <Text style={styles.benefit}>・登録上限の拡張</Text>
          <Text style={styles.benefit}>・年額は2か月分お得</Text>
        </View>
      </SectionBlock>

      <SectionBlock title="購入の復元" subtitle={purchaseStatusText}>
        <View style={styles.purchaseActions}>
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
        <Text style={styles.description}>
          既存Pro購入者は、購入時と同じApple IDで復元すると権利を確認できます。
        </Text>
        <Text style={styles.legalText}>
          購入前に
          <Text style={styles.link} onPress={() => openExternalUrl(TERMS_URL)}>
            利用規約
          </Text>
          と
          <Text style={styles.link} onPress={() => openExternalUrl(PRIVACY_POLICY_URL)}>
            プライバシーポリシー
          </Text>
          を確認してください。
        </Text>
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
  planList: {
    gap: uiSpacing.sm
  },
  planOption: {
    borderWidth: 1,
    borderColor: uiColors.border,
    borderRadius: 8,
    padding: uiSpacing.sm,
    gap: uiSpacing.xs,
    backgroundColor: uiColors.surface
  },
  planHeader: {
    flexDirection: "row",
    justifyContent: "space-between",
    gap: uiSpacing.sm,
    flexWrap: "wrap"
  },
  planTitle: {
    ...uiTextStyles.bodyStrong
  },
  planPrice: {
    ...uiTextStyles.bodyStrong,
    color: uiColors.accentDark
  },
  planBenefit: {
    ...uiTextStyles.helper,
    color: uiColors.textSubtle
  },
  benefitList: {
    gap: 2
  },
  benefit: {
    ...uiTextStyles.note,
    color: uiColors.textSubtle
  },
  purchaseActions: {
    gap: uiSpacing.sm
  },
  legalText: {
    ...uiTextStyles.note,
    color: uiColors.textSubtle,
    lineHeight: 18
  },
  link: {
    color: uiColors.accentDark,
    fontWeight: "700"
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

import { useEffect } from "react";
import { Redirect } from "expo-router";
import { Alert, StyleSheet, Text, View } from "react-native";

import { BenefitBalanceCard } from "@/components/benefits/BenefitBalanceCard";
import { BenefitExchangeCard } from "@/components/benefits/BenefitExchangeCard";
import { BenefitPlanNote } from "@/components/benefits/BenefitPlanNote";
import { RewardedAdPointCard } from "@/components/benefits/RewardedAdPointCard";
import { ScreenContainer } from "@/components/ui/ScreenContainer";
import { SectionBlock } from "@/components/ui/SectionBlock";
import { usePlanEntitlements } from "@/hooks/use-plan-entitlements";
import { BENEFIT_REWARDS } from "@/lib/constants/benefits";
import { ENABLE_BENEFITS_TAB } from "@/lib/constants/release-mode";
import { uiColors, uiTextStyles } from "@/lib/theme/tokens";
import {
  getLocalDateString,
  isLocalDateActive,
  useBenefitStore
} from "@/store/benefit-store";
import type { BenefitExchangeStatus, BenefitReward } from "@/types/benefit";

type RewardStatusView = {
  status: BenefitExchangeStatus;
  message: string;
};

const getActiveUntilText = (untilDate: string | undefined) =>
  untilDate ? `${untilDate}まで有効中です` : "有効中です";

export default function BenefitsScreen() {
  if (!ENABLE_BENEFITS_TAB) {
    return <Redirect href="/" />;
  }

  return <BenefitsContent />;
}

function BenefitsContent() {
  const {
    supportPointBalance,
    todayAdWatchCount,
    adFreeUntil,
    paidFeaturePassUntil,
    syncAdWatchDate,
    receiveAdWatchPoints,
    exchangeReward
  } = useBenefitStore();
  const { effectivePlan } = usePlanEntitlements();

  useEffect(() => {
    syncAdWatchDate();
  }, [syncAdWatchDate]);

  const today = getLocalDateString();
  const adFreeActive = isLocalDateActive(adFreeUntil, today);
  const paidFeaturePassActive = isLocalDateActive(paidFeaturePassUntil, today);

  const getRewardStatusView = (reward: BenefitReward): RewardStatusView => {
    if (effectivePlan === "premium") {
      return {
        status: "premium_unnecessary",
        message: "Premium利用中のため交換不要です"
      };
    }

    if (effectivePlan === "pro") {
      return {
        status: "pro_unnecessary",
        message: "Pro利用中のため交換不要です"
      };
    }

    if (reward.kind === "paid_feature_pass" && paidFeaturePassActive) {
      return {
        status: "pass_active",
        message: getActiveUntilText(paidFeaturePassUntil)
      };
    }

    if (reward.kind === "ad_free" && adFreeActive) {
      return {
        status: "active",
        message: getActiveUntilText(adFreeUntil)
      };
    }

    if (supportPointBalance < reward.requiredPoints) {
      return {
        status: "insufficient_points",
        message: `あと${reward.requiredPoints - supportPointBalance}ptで交換できます`
      };
    }

    return {
      status: "available",
      message: "交換できます"
    };
  };

  const handleEarnRewardedAdPoints = () => {
    const received = receiveAdWatchPoints();

    if (received) {
      Alert.alert("受け取りました", "応援ポイントを10pt追加しました。");
      return;
    }

    Alert.alert("本日の上限に達しました", "明日また応援ポイントを受け取れます。");
  };

  const handleExchange = (reward: BenefitReward) => {
    const exchanged = exchangeReward(reward);

    if (exchanged) {
      Alert.alert("交換しました", `${reward.title}を反映しました。`);
      return;
    }

    Alert.alert("交換できません", "応援ポイントが不足しています。");
  };

  return (
    <ScreenContainer contentStyle={styles.content}>
      <View style={styles.header}>
        <Text style={styles.screenTitle}>特典</Text>
        <Text style={styles.lead}>
          応援ポイントを使って、アプリ内の特典を一時的に試せます。
        </Text>
      </View>

      <BenefitBalanceCard balance={supportPointBalance} />
      {effectivePlan === "free" ? (
        <RewardedAdPointCard
          todayAdWatchCount={todayAdWatchCount}
          onEarnedReward={handleEarnRewardedAdPoints}
        />
      ) : null}

      <SectionBlock
        title="交換先"
        tone="plain"
      >
        <View style={styles.rewardList}>
          {BENEFIT_REWARDS.map((reward) => {
            const statusView = getRewardStatusView(reward);

            return (
              <BenefitExchangeCard
                key={reward.key}
                reward={reward}
                status={statusView.status}
                statusMessage={statusView.message}
                onExchange={() => handleExchange(reward)}
              />
            );
          })}
        </View>
      </SectionBlock>

      <BenefitPlanNote />
    </ScreenContainer>
  );
}

const styles = StyleSheet.create({
  content: {
    gap: 18
  },
  header: {
    gap: 6
  },
  screenTitle: {
    ...uiTextStyles.screenTitle
  },
  lead: {
    ...uiTextStyles.helper,
    color: uiColors.textSubtle
  },
  rewardList: {
    gap: 0
  }
});

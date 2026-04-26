import { Pressable, StyleSheet, Text, View } from "react-native";

import { uiColors, uiRadii, uiSpacing, uiTextStyles } from "@/lib/theme/tokens";
import type { BenefitExchangeStatus, BenefitReward } from "@/types/benefit";

type Props = {
  reward: BenefitReward;
  status: BenefitExchangeStatus;
  statusMessage: string;
  onExchange: () => void;
};

const shortDescriptions: Record<BenefitReward["key"], string> = {
  ad_free_day: "広告なしの体験を1日だけ試せます",
  paid_feature_pass_7_days: "有料機能を7日間試せます",
  paid_feature_pass_30_days: "有料機能を30日間試せます"
};

const buttonTitles: Record<BenefitExchangeStatus, string> = {
  available: "交換",
  insufficient_points: "不足",
  premium_unnecessary: "交換不要",
  pro_unnecessary: "交換不要",
  pass_active: "交換不要",
  active: "有効中"
};

export const BenefitExchangeCard = ({ reward, status, statusMessage, onExchange }: Props) => {
  const canExchange = status === "available";
  const buttonTitle = statusMessage.includes("交換済み") ? "交換済み" : buttonTitles[status];

  return (
    <View style={styles.container}>
      <View style={styles.main}>
        <Text style={styles.title}>{reward.title}</Text>
        <Text style={styles.description}>{shortDescriptions[reward.key]}</Text>
        <Text style={[styles.status, canExchange ? styles.statusAvailable : styles.statusMuted]}>
          {statusMessage}
        </Text>
      </View>

      <View style={styles.side}>
        <Text style={styles.points}>{reward.requiredPoints}pt</Text>
        <Pressable
          style={({ pressed }) => [
            styles.action,
            canExchange ? styles.actionEnabled : styles.actionDisabled,
            pressed && canExchange && styles.actionPressed
          ]}
          disabled={!canExchange}
          onPress={onExchange}
        >
          <Text style={[styles.actionText, canExchange ? styles.actionTextEnabled : styles.actionTextDisabled]}>
            {buttonTitle}
          </Text>
        </Pressable>
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flexDirection: "row",
    alignItems: "flex-start",
    justifyContent: "space-between",
    backgroundColor: uiColors.surface,
    borderBottomWidth: 1,
    borderBottomColor: uiColors.border,
    paddingVertical: uiSpacing.md,
    gap: uiSpacing.md
  },
  main: {
    flex: 1,
    gap: 3
  },
  title: {
    ...uiTextStyles.bodyStrong
  },
  description: {
    ...uiTextStyles.helper,
    color: uiColors.textSubtle
  },
  status: {
    ...uiTextStyles.note,
    fontWeight: "600"
  },
  statusAvailable: {
    color: uiColors.accentDark
  },
  statusMuted: {
    color: uiColors.textMuted
  },
  side: {
    minWidth: 86,
    alignItems: "flex-end",
    gap: uiSpacing.xs
  },
  points: {
    ...uiTextStyles.helper,
    color: uiColors.accentDark,
    fontWeight: "700"
  },
  action: {
    minHeight: 30,
    minWidth: 70,
    alignItems: "center",
    justifyContent: "center",
    borderRadius: uiRadii.pill,
    paddingHorizontal: uiSpacing.sm,
    paddingVertical: 4
  },
  actionEnabled: {
    backgroundColor: uiColors.accent
  },
  actionDisabled: {
    backgroundColor: uiColors.surfaceSoft,
    borderWidth: 1,
    borderColor: uiColors.border
  },
  actionPressed: {
    backgroundColor: uiColors.accentPressed,
    opacity: 0.86
  },
  actionText: {
    ...uiTextStyles.note,
    fontWeight: "700"
  },
  actionTextEnabled: {
    color: uiColors.textOnAccent
  },
  actionTextDisabled: {
    color: uiColors.textMuted
  }
});

import { StyleSheet, Text, View } from "react-native";

import { AppButton } from "@/components/ui/AppButton";
import { Badge } from "@/components/ui/Badge";
import { uiColors, uiRadii, uiSpacing, uiTextStyles } from "@/lib/theme/tokens";
import type { BenefitExchangeStatus, BenefitReward } from "@/types/benefit";

type Props = {
  reward: BenefitReward;
  status: BenefitExchangeStatus;
  statusMessage: string;
  onExchange: () => void;
};

const buttonTitles: Record<BenefitExchangeStatus, string> = {
  available: "交換する",
  insufficient_points: "ポイント不足",
  premium_unnecessary: "交換不要",
  pro_unnecessary: "交換不要",
  pass_active: "交換不要",
  active: "有効中"
};

export const BenefitExchangeCard = ({ reward, status, statusMessage, onExchange }: Props) => {
  const canExchange = status === "available";

  return (
    <View style={styles.container}>
      <View style={styles.header}>
        <View style={styles.titleWrap}>
          <Text style={styles.title}>{reward.title}</Text>
          <Text style={styles.description}>{reward.description}</Text>
        </View>
        <Badge label={`${reward.requiredPoints}pt`} />
      </View>

      <Text style={[styles.status, canExchange ? styles.statusAvailable : styles.statusMuted]}>
        {statusMessage}
      </Text>

      <AppButton
        title={buttonTitles[status]}
        onPress={onExchange}
        disabled={!canExchange}
        variant={canExchange ? "primary" : "secondary"}
        fullWidth
      />
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    backgroundColor: uiColors.surface,
    borderWidth: 1,
    borderColor: uiColors.border,
    borderRadius: uiRadii.card,
    paddingHorizontal: uiSpacing.md,
    paddingVertical: uiSpacing.md,
    gap: uiSpacing.sm
  },
  header: {
    flexDirection: "row",
    alignItems: "flex-start",
    justifyContent: "space-between",
    gap: uiSpacing.sm
  },
  titleWrap: {
    flex: 1,
    gap: 4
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
  }
});

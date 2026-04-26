import { StyleSheet, Text, View } from "react-native";

import { AppButton } from "@/components/ui/AppButton";
import { AD_WATCH_POINT_AMOUNT, DAILY_AD_WATCH_LIMIT } from "@/lib/constants/benefits";
import { uiColors, uiRadii, uiSpacing, uiTextStyles } from "@/lib/theme/tokens";

type Props = {
  todayAdWatchCount: number;
  onReceive: () => void;
};

export const AdWatchMockCard = ({ todayAdWatchCount, onReceive }: Props) => {
  const remainingCount = Math.max(DAILY_AD_WATCH_LIMIT - todayAdWatchCount, 0);
  const reachedLimit = remainingCount <= 0;

  return (
    <View style={styles.container}>
      <View style={styles.copy}>
        <Text style={styles.title}>広告を見て応援ポイントを受け取る</Text>
        <Text style={styles.description}>
          1回視聴で{AD_WATCH_POINT_AMOUNT}pt・1日{DAILY_AD_WATCH_LIMIT}回まで
        </Text>
        <Text style={styles.note}>今日の残り回数: {remainingCount}回</Text>
      </View>
      <AppButton
        title={reachedLimit ? "本日の上限に達しました" : "受け取る"}
        onPress={onReceive}
        disabled={reachedLimit}
        fullWidth
      />
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    backgroundColor: uiColors.surfaceSoft,
    borderRadius: uiRadii.card,
    paddingHorizontal: uiSpacing.lg,
    paddingVertical: uiSpacing.lg,
    gap: uiSpacing.md
  },
  copy: {
    gap: 4
  },
  title: {
    ...uiTextStyles.cardTitle
  },
  description: {
    ...uiTextStyles.helper,
    color: uiColors.textSubtle
  },
  note: {
    ...uiTextStyles.note,
    color: uiColors.textMuted
  }
});

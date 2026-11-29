import { Alert, Pressable, StyleSheet, Text, View } from "react-native";

import { useRewardedSupportPointAd } from "@/hooks/use-rewarded-support-point-ad";
import { ENABLE_ADMOB } from "@/lib/constants/admob";
import { AD_WATCH_POINT_AMOUNT, DAILY_AD_WATCH_LIMIT } from "@/lib/constants/benefits";
import { uiColors, uiRadii, uiSpacing, uiTextStyles } from "@/lib/theme/tokens";

type Props = {
  todayAdWatchCount: number;
  onEarnedReward: () => void;
};

export const RewardedAdPointCard = ({ todayAdWatchCount, onEarnedReward }: Props) => {
  const remainingCount = Math.max(DAILY_AD_WATCH_LIMIT - todayAdWatchCount, 0);
  const reachedLimit = remainingCount <= 0;
  const rewardedAd = useRewardedSupportPointAd({
    enabled: !reachedLimit,
    onEarnedReward
  });
  if (!ENABLE_ADMOB) {
    return (
      <View style={styles.container}>
        <Text style={styles.description}>この公開用アーカイブでは広告視聴を停止しています。</Text>
      </View>
    );
  }

  const isAdPreparing = !reachedLimit && !rewardedAd.isReady;
  const isCtaDisabled = reachedLimit || isAdPreparing;

  return (
    <View style={styles.container}>
      <Pressable
        onPress={() => {
          if (!rewardedAd.show()) {
            Alert.alert(
              "広告を準備しています",
              "通信状況を確認し、時間をおいてもう一度お試しください。"
            );
          }
        }}
        disabled={isCtaDisabled}
        style={({ pressed }) => [
          styles.cta,
          isCtaDisabled && styles.ctaDisabled,
          pressed && !reachedLimit && rewardedAd.isReady && styles.ctaPressed
        ]}
      >
        <Text style={[styles.ctaSmall, isCtaDisabled && styles.ctaTextDisabled]}>
          {isAdPreparing ? "広告を準備しています" : "広告を見て"}
        </Text>
        <Text style={[styles.ctaText, isCtaDisabled && styles.ctaTextDisabled]}>
          {reachedLimit
            ? "本日の上限に達しました"
            : isAdPreparing
              ? "時間をおいて再度お試しください"
              : "応援ポイントを受け取る"}
        </Text>
      </Pressable>

      <Text style={styles.description}>
        {isAdPreparing
          ? "広告が読み込めると応援ポイントを受け取れます"
          : `1回${AD_WATCH_POINT_AMOUNT}pt・1日${DAILY_AD_WATCH_LIMIT}回まで`}
      </Text>

      <View style={styles.remainingRow}>
        <Text style={styles.note}>今日の残り {remainingCount}回</Text>
        <View style={styles.dotRow}>
          {Array.from({ length: DAILY_AD_WATCH_LIMIT }).map((_, index) => (
            <View
              key={index}
              style={[styles.dot, index < remainingCount ? styles.dotActive : styles.dotMuted]}
            />
          ))}
        </View>
      </View>

      <Pressable
        onPress={() => {
          Alert.alert(
            "応援ポイントについて",
            "広告視聴やアプリ内特典に使うポイントです。現金、外部ギフト券、他ユーザーへの譲渡には使えません。"
          );
        }}
        style={({ pressed }) => [styles.helpLink, pressed && styles.helpPressed]}
      >
        <Text style={styles.helpText}>？ 応援ポイントについて</Text>
      </Pressable>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    alignItems: "center",
    backgroundColor: "transparent",
    paddingHorizontal: uiSpacing.md,
    paddingBottom: uiSpacing.sm,
    gap: uiSpacing.xs
  },
  cta: {
    minHeight: 64,
    alignSelf: "stretch",
    alignItems: "center",
    justifyContent: "center",
    borderRadius: uiRadii.pill,
    backgroundColor: uiColors.accent,
    paddingHorizontal: uiSpacing.lg,
    paddingVertical: uiSpacing.sm
  },
  ctaDisabled: {
    backgroundColor: uiColors.accentSoft,
    opacity: 0.72
  },
  ctaPressed: {
    backgroundColor: uiColors.accentPressed,
    opacity: 0.88
  },
  ctaSmall: {
    ...uiTextStyles.note,
    color: uiColors.textOnAccent,
    fontWeight: "600"
  },
  ctaText: {
    fontSize: 18,
    lineHeight: 24,
    color: uiColors.textOnAccent,
    fontWeight: "700",
    letterSpacing: 0,
    textAlign: "center"
  },
  ctaTextDisabled: {
    color: uiColors.accentDark
  },
  description: {
    ...uiTextStyles.note,
    color: uiColors.textSubtle
  },
  remainingRow: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: uiSpacing.xs
  },
  note: {
    ...uiTextStyles.note,
    color: uiColors.textMuted
  },
  dotRow: {
    flexDirection: "row",
    gap: 4
  },
  dot: {
    width: 6,
    height: 6,
    borderRadius: uiRadii.pill
  },
  dotActive: {
    backgroundColor: uiColors.accent
  },
  dotMuted: {
    backgroundColor: uiColors.borderStrong
  },
  helpLink: {
    paddingHorizontal: uiSpacing.sm,
    paddingVertical: 4
  },
  helpText: {
    ...uiTextStyles.helper,
    color: uiColors.accentDark,
    fontWeight: "600"
  },
  helpPressed: {
    opacity: 0.72
  }
});

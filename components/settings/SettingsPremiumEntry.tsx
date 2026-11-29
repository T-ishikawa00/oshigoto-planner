import Ionicons from "@expo/vector-icons/Ionicons";
import { Pressable, StyleSheet, Text, View } from "react-native";

import { uiColors, uiRadii, uiSpacing, uiTextStyles } from "@/lib/theme/tokens";

type Props = {
  currentPlanLabel: string;
  onPress: () => void;
};

export const SettingsPremiumEntry = ({ currentPlanLabel, onPress }: Props) => (
  <Pressable style={({ pressed }) => [styles.container, pressed && styles.pressed]} onPress={onPress}>
    <View style={styles.left}>
      <View style={styles.iconWrap}>
        <Ionicons name="sparkles-outline" size={18} color={uiColors.accentDark} />
      </View>
      <View style={styles.copy}>
        <Text style={styles.title}>プレミアムサービス</Text>
        <Text style={styles.description} numberOfLines={1}>
          広告非表示と登録上限を管理できます
        </Text>
        <View style={styles.benefitRow}>
          <Text style={styles.benefitPill}>広告を非表示</Text>
          <Text style={styles.benefitPill}>登録上限を拡張</Text>
        </View>
      </View>
    </View>
    <View style={styles.right}>
      <Text style={styles.plan}>{currentPlanLabel}</Text>
      <Ionicons name="chevron-forward" size={16} color={uiColors.textMuted} />
    </View>
  </Pressable>
);

const styles = StyleSheet.create({
  container: {
    minHeight: 84,
    borderRadius: uiRadii.card,
    backgroundColor: uiColors.lavenderSoft,
    paddingHorizontal: uiSpacing.md,
    paddingVertical: uiSpacing.sm,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    gap: uiSpacing.sm
  },
  left: {
    flex: 1,
    flexDirection: "row",
    alignItems: "center",
    gap: uiSpacing.sm
  },
  iconWrap: {
    width: 32,
    height: 32,
    borderRadius: uiRadii.pill,
    alignItems: "center",
    justifyContent: "center",
    backgroundColor: uiColors.accentSoft
  },
  copy: {
    flex: 1,
    gap: 2
  },
  title: {
    ...uiTextStyles.bodyStrong,
    fontSize: 16
  },
  description: {
    ...uiTextStyles.note,
    color: uiColors.textSubtle
  },
  benefitRow: {
    flexDirection: "row",
    gap: 6,
    marginTop: 2
  },
  benefitPill: {
    ...uiTextStyles.note,
    color: uiColors.accentDark,
    borderWidth: 1,
    borderColor: uiColors.borderStrong,
    borderRadius: uiRadii.pill,
    paddingHorizontal: 8,
    paddingVertical: 2
  },
  right: {
    flexDirection: "row",
    alignItems: "center",
    gap: 4
  },
  plan: {
    ...uiTextStyles.helper,
    color: uiColors.accentDark,
    fontWeight: "600"
  },
  pressed: {
    opacity: 0.86
  }
});

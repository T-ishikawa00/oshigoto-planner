import { router } from "expo-router";
import { Modal, StyleSheet, Text, View } from "react-native";

import { AppButton } from "@/components/ui/AppButton";
import { UPGRADE_REASON_LABELS } from "@/lib/constants/display-labels";
import { uiColors, uiRadii, uiSpacing, uiTextStyles } from "@/lib/theme/tokens";
import type { UpgradeReason } from "@/types/ui";

type Props = {
  visible: boolean;
  reason: UpgradeReason;
  onClose: () => void;
};

export const UpgradePromptSheet = ({ visible, reason, onClose }: Props) => {
  const message = reason
    ? UPGRADE_REASON_LABELS[reason]
    : "この操作はアップグレードで利用できます。";

  return (
    <Modal visible={visible} transparent animationType="fade" onRequestClose={onClose}>
      <View style={styles.backdrop}>
        <View style={styles.sheet}>
          <Text style={styles.title}>アップグレードで使える機能です</Text>
          <Text style={styles.description}>{message}</Text>
          <View style={styles.benefitList}>
            <Text style={styles.benefit}>・広告表示をオフにできます</Text>
            <Text style={styles.benefit}>・推しとイベントの登録上限を拡張できます</Text>
          </View>
          <View style={styles.actions}>
            <AppButton title="あとで" variant="tertiary" onPress={onClose} />
            <AppButton
              title="プランを見る"
              onPress={() => {
                onClose();
                router.push("/plan");
              }}
            />
          </View>
        </View>
      </View>
    </Modal>
  );
};

const styles = StyleSheet.create({
  backdrop: {
    flex: 1,
    backgroundColor: uiColors.overlay,
    alignItems: "center",
    justifyContent: "center",
    padding: uiSpacing.lg
  },
  sheet: {
    width: "100%",
    borderRadius: uiRadii.card,
    backgroundColor: uiColors.surface,
    borderWidth: 1,
    borderColor: uiColors.border,
    padding: uiSpacing.lg,
    gap: uiSpacing.sm
  },
  title: {
    ...uiTextStyles.cardTitle
  },
  description: {
    ...uiTextStyles.helper,
    lineHeight: 20
  },
  benefitList: {
    gap: 2
  },
  benefit: {
    ...uiTextStyles.note,
    color: uiColors.textSubtle
  },
  actions: {
    flexDirection: "row",
    justifyContent: "flex-end",
    gap: uiSpacing.sm
  }
});

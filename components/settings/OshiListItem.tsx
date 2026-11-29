import Ionicons from "@expo/vector-icons/Ionicons";
import { Image, StyleSheet, Text, View } from "react-native";

import { AppButton } from "@/components/ui/AppButton";
import { uiColors, uiRadii, uiSpacing, uiTextStyles } from "@/lib/theme/tokens";
import type { Oshi } from "@/types/domain";

type Props = {
  oshi: Oshi;
  isCurrent: boolean;
  onSetCurrent: () => void;
  onEdit: () => void;
  onArchiveToggle: () => void;
};

export const OshiListItem = ({ oshi, isCurrent, onSetCurrent, onEdit, onArchiveToggle }: Props) => (
  <View style={styles.container}>
    <View style={styles.main}>
      {oshi.photoUri ? (
        <Image source={{ uri: oshi.photoUri }} style={styles.avatar} />
      ) : (
        <View style={[styles.avatar, styles.avatarPlaceholder]}>
          <Ionicons name="person-outline" size={16} color={uiColors.textMuted} />
        </View>
      )}
      <View style={styles.copy}>
        <Text style={styles.name}>{oshi.name}</Text>
        <Text style={styles.meta}>
          {oshi.groupName ? `${oshi.groupName} ・ ` : ""}
          {oshi.isArchived ? "アーカイブ済み" : isCurrent ? "現在の推し" : "アクティブ"}
        </Text>
        {oshi.memo ? <Text style={styles.memo}>{oshi.memo}</Text> : null}
      </View>
    </View>
    <View style={styles.actions}>
      <AppButton title="編集" variant="tertiary" compact onPress={onEdit} />
      {!oshi.isArchived ? (
        <AppButton
          title={isCurrent ? "選択中" : "この推しに切替"}
          variant="ghost"
          compact
          onPress={onSetCurrent}
          disabled={isCurrent}
        />
      ) : null}
      <AppButton
        title={oshi.isArchived ? "再表示" : "アーカイブ"}
        variant="secondary"
        compact
        onPress={onArchiveToggle}
      />
    </View>
  </View>
);

const styles = StyleSheet.create({
  container: {
    borderWidth: 1,
    borderColor: uiColors.border,
    borderRadius: uiRadii.supportCard,
    padding: uiSpacing.sm,
    flexDirection: "row",
    justifyContent: "space-between",
    gap: uiSpacing.sm,
    backgroundColor: uiColors.surface
  },
  main: {
    flex: 1,
    flexDirection: "row",
    gap: uiSpacing.sm
  },
  avatar: {
    width: 38,
    height: 38,
    borderRadius: uiRadii.pill
  },
  avatarPlaceholder: {
    alignItems: "center",
    justifyContent: "center",
    borderWidth: 1,
    borderColor: uiColors.border,
    backgroundColor: uiColors.surfaceSoft
  },
  copy: {
    flex: 1,
    gap: 3
  },
  name: {
    ...uiTextStyles.helper,
    fontWeight: "700",
    color: uiColors.text
  },
  meta: {
    ...uiTextStyles.note
  },
  memo: {
    ...uiTextStyles.note,
    color: uiColors.textSubtle
  },
  actions: {
    gap: 6
  }
});

import { Ionicons } from "@expo/vector-icons";
import { Image, StyleSheet, Text, View } from "react-native";

import { AppButton } from "@/components/ui/AppButton";
import { uiColors, uiRadii, uiSpacing, uiTextStyles } from "@/lib/theme/tokens";
import type { Oshi } from "@/types/domain";

type CurrentOshiLite = Pick<Oshi, "name" | "photoUri">;

type Props = {
  variant: "strong" | "compact";
  currentOshi: CurrentOshiLite | null;
  onPressSwitch: () => void;
  switchLabel?: string;
};

export const CurrentOshiContextBar = ({
  variant,
  currentOshi,
  onPressSwitch,
  switchLabel = "切替"
}: Props) =>
  variant === "strong" ? (
    <View style={styles.strongContainer}>
      <View style={styles.strongLeft}>
        <Avatar photoUri={currentOshi?.photoUri} name={currentOshi?.name} size={46} />
        <View style={styles.copy}>
          <Text style={styles.strongLabel}>現在の推し</Text>
          <Text style={styles.strongName} numberOfLines={1}>
            {currentOshi?.name ?? "未設定"}
          </Text>
          <Text style={styles.strongNote} numberOfLines={1}>
            {currentOshi ? "この推しの予定・支出・グッズを表示中" : "推しを設定すると表示対象が決まります"}
          </Text>
        </View>
      </View>
      <View style={styles.strongAction}>
        <AppButton title={switchLabel} variant="secondary" compact onPress={onPressSwitch} />
      </View>
    </View>
  ) : (
    <View style={styles.compactContainer}>
      <View style={styles.compactLeft}>
        <Avatar photoUri={currentOshi?.photoUri} name={currentOshi?.name} size={28} />
        <View style={styles.compactCopy}>
          <Text style={styles.compactLabel}>表示中の推し</Text>
          <Text style={styles.compactName} numberOfLines={1}>
            {currentOshi?.name ?? "未設定"}
          </Text>
        </View>
      </View>
      <AppButton title={switchLabel} variant="tertiary" compact onPress={onPressSwitch} />
    </View>
  );

type AvatarProps = {
  photoUri?: string;
  name?: string;
  size: number;
};

const Avatar = ({ photoUri, name, size }: AvatarProps) => {
  const initials = name?.trim().slice(0, 1) ?? "";

  if (photoUri) {
    return <Image source={{ uri: photoUri }} style={[styles.avatar, { width: size, height: size }]} />;
  }

  return (
    <View style={[styles.avatar, styles.placeholderAvatar, { width: size, height: size }]}>
      {initials ? (
        <Text style={styles.placeholderInitial}>{initials}</Text>
      ) : (
        <Ionicons name="person-outline" size={size > 40 ? 18 : 14} color={uiColors.textMuted} />
      )}
    </View>
  );
};

const styles = StyleSheet.create({
  strongContainer: {
    minHeight: 96,
    borderWidth: 1,
    borderColor: uiColors.border,
    borderRadius: uiRadii.card,
    backgroundColor: uiColors.surface,
    paddingHorizontal: uiSpacing.md,
    paddingVertical: uiSpacing.md,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    gap: uiSpacing.sm
  },
  strongLeft: {
    flexDirection: "row",
    alignItems: "center",
    gap: uiSpacing.sm,
    flex: 1
  },
  copy: {
    flex: 1,
    gap: 1
  },
  strongLabel: {
    ...uiTextStyles.note,
    color: uiColors.textSubtle,
    fontWeight: "600"
  },
  strongName: {
    ...uiTextStyles.bodyStrong,
    fontSize: 18,
    lineHeight: 24
  },
  strongNote: {
    ...uiTextStyles.note,
    color: uiColors.textSubtle
  },
  strongAction: {
    flexShrink: 0
  },
  compactContainer: {
    minHeight: 44,
    borderWidth: 1,
    borderColor: uiColors.border,
    borderRadius: uiRadii.button,
    backgroundColor: uiColors.surface,
    paddingHorizontal: uiSpacing.sm,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    gap: uiSpacing.xs
  },
  compactLeft: {
    flexDirection: "row",
    alignItems: "center",
    gap: uiSpacing.xs,
    flex: 1
  },
  compactCopy: {
    flex: 1,
    gap: 1
  },
  compactLabel: {
    ...uiTextStyles.note,
    color: uiColors.textMuted
  },
  compactName: {
    ...uiTextStyles.helper,
    color: uiColors.text,
    fontWeight: "600"
  },
  avatar: {
    borderRadius: uiRadii.pill
  },
  placeholderAvatar: {
    alignItems: "center",
    justifyContent: "center",
    backgroundColor: uiColors.surfaceSubtle,
    borderWidth: 1,
    borderColor: uiColors.border
  },
  placeholderInitial: {
    ...uiTextStyles.helper,
    color: uiColors.textSubtle,
    fontWeight: "700"
  }
});

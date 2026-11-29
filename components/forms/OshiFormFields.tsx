import Ionicons from "@expo/vector-icons/Ionicons";
import { Image, StyleSheet, Text, View } from "react-native";

import { AppButton } from "@/components/ui/AppButton";
import { AppTextInput } from "@/components/ui/AppTextInput";
import { uiColors, uiRadii, uiSpacing, uiTextStyles } from "@/lib/theme/tokens";

type Props = {
  name: string;
  onChangeName: (value: string) => void;
  photoUri: string;
  onPressPickPhoto: () => void;
  onPressClearPhoto: () => void;
  groupName: string;
  onChangeGroupName: (value: string) => void;
  memo: string;
  onChangeMemo: (value: string) => void;
};

export const OshiFormFields = ({
  name,
  onChangeName,
  photoUri,
  onPressPickPhoto,
  onPressClearPhoto,
  groupName,
  onChangeGroupName,
  memo,
  onChangeMemo
}: Props) => (
  <>
    <View style={styles.photoSection}>
      <Text style={styles.photoLabel}>写真（任意）</Text>
      <View style={styles.photoCard}>
        {photoUri ? (
          <Image source={{ uri: photoUri }} style={styles.photoImage} />
        ) : (
          <View style={styles.photoPlaceholder}>
            <Ionicons name="image-outline" size={26} color={uiColors.textMuted} />
            <Text style={styles.photoPlaceholderText}>未設定</Text>
          </View>
        )}
        <View style={styles.photoActions}>
          <AppButton
            title={photoUri ? "写真を変更" : "ライブラリから選択"}
            onPress={onPressPickPhoto}
            variant="secondary"
            compact
          />
          {photoUri ? (
            <AppButton title="写真を削除" onPress={onPressClearPhoto} variant="tertiary" compact />
          ) : null}
        </View>
      </View>
    </View>

    <AppTextInput label="推し名 *" value={name} onChangeText={onChangeName} />
    <AppTextInput label="グループ / 作品名" value={groupName} onChangeText={onChangeGroupName} />
    <AppTextInput label="ひとこと / メモ" value={memo} onChangeText={onChangeMemo} multiline />
  </>
);

const styles = StyleSheet.create({
  photoSection: {
    gap: 6
  },
  photoLabel: {
    ...uiTextStyles.helper,
    fontWeight: "600",
    color: uiColors.textSubtle
  },
  photoCard: {
    borderWidth: 1,
    borderColor: uiColors.border,
    borderRadius: uiRadii.button,
    backgroundColor: uiColors.surfaceSoft,
    padding: uiSpacing.md,
    gap: uiSpacing.sm
  },
  photoImage: {
    width: 88,
    height: 88,
    borderRadius: uiRadii.pill
  },
  photoPlaceholder: {
    width: 88,
    height: 88,
    borderRadius: uiRadii.pill,
    borderWidth: 1,
    borderColor: uiColors.border,
    backgroundColor: uiColors.surface,
    alignItems: "center",
    justifyContent: "center",
    gap: 2
  },
  photoPlaceholderText: {
    ...uiTextStyles.note,
    color: uiColors.textMuted
  },
  photoActions: {
    flexDirection: "row",
    gap: uiSpacing.sm
  }
});

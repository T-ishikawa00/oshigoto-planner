import * as ImagePicker from "expo-image-picker";
import { router, Stack, useLocalSearchParams } from "expo-router";
import { useMemo, useState } from "react";
import { Alert } from "react-native";

import { OshiFormFields } from "@/components/forms/OshiFormFields";
import { AppButton } from "@/components/ui/AppButton";
import { ScreenContainer } from "@/components/ui/ScreenContainer";
import { UpgradePromptSheet } from "@/components/ui/UpgradePromptSheet";
import { useFormBackGuard } from "@/components/ui/useFormBackGuard";
import { usePlanEntitlements } from "@/hooks/use-plan-entitlements";
import { validateOshiInput } from "@/lib/validators/oshi-validator";
import { useOshiStore } from "@/store/oshi-store";
import { useUiStore } from "@/store/ui-store";

const VALID_RETURN_TO = new Set(["/", "/events", "/report", "/settings", "/oshi"]);

const resolveReturnTo = (value: string | string[] | undefined): string | null => {
  const route = Array.isArray(value) ? value[0] : value;
  return route && VALID_RETURN_TO.has(route) ? route : null;
};

export default function NewOshiScreen() {
  const { returnTo } = useLocalSearchParams<{ returnTo?: string }>();
  const createOshi = useOshiStore((state) => state.createOshi);
  const { canCreateMoreOshi } = usePlanEntitlements();
  const upgradePrompt = useUiStore((state) => state.upgradePrompt);
  const openUpgradePrompt = useUiStore((state) => state.openUpgradePrompt);
  const closeUpgradePrompt = useUiStore((state) => state.closeUpgradePrompt);
  const resolvedReturnTo = useMemo(() => resolveReturnTo(returnTo), [returnTo]);

  const [name, setName] = useState("");
  const [photoUri, setPhotoUri] = useState("");
  const [groupName, setGroupName] = useState("");
  const [memo, setMemo] = useState("");
  const isDirty =
    name.trim().length > 0 ||
    photoUri.trim().length > 0 ||
    groupName.trim().length > 0 ||
    memo.trim().length > 0;
  const { allowNextNavigation, handleBack } = useFormBackGuard({
    fallbackHref: "/oshi",
    isDirty,
    returnToHref: resolvedReturnTo
  });

  const pickPhotoFromLibrary = async () => {
    const permission = await ImagePicker.requestMediaLibraryPermissionsAsync();
    if (!permission.granted) {
      Alert.alert("写真へのアクセス許可が必要です", "ライブラリから写真を選ぶには許可が必要です。");
      return;
    }

    const result = await ImagePicker.launchImageLibraryAsync({
      mediaTypes: ImagePicker.MediaTypeOptions.Images,
      allowsMultipleSelection: false,
      allowsEditing: false,
      quality: 1
    });
    if (result.canceled || result.assets.length === 0) {
      return;
    }
    setPhotoUri(result.assets[0].uri);
  };

  const onSubmit = () => {
    const errors = validateOshiInput({ name });
    if (errors.length > 0) {
      Alert.alert("入力エラー", errors.join("\n"));
      return;
    }
    if (!canCreateMoreOshi) {
      openUpgradePrompt("oshi_limit");
      return;
    }

    createOshi({
      name,
      photoUri,
      groupName,
      memo
    });
    allowNextNavigation();
    router.replace((resolvedReturnTo ?? "/oshi") as never);
  };

  return (
    <ScreenContainer>
      <Stack.Screen
        options={{
          headerLeft: () => (
            <AppButton title="戻る" onPress={handleBack} variant="tertiary" compact />
          )
        }}
      />
      <OshiFormFields
        name={name}
        onChangeName={setName}
        photoUri={photoUri}
        onPressPickPhoto={() => void pickPhotoFromLibrary()}
        onPressClearPhoto={() => setPhotoUri("")}
        groupName={groupName}
        onChangeGroupName={setGroupName}
        memo={memo}
        onChangeMemo={setMemo}
      />
      <AppButton title="保存" onPress={onSubmit} />

      <UpgradePromptSheet
        visible={upgradePrompt.isVisible}
        reason={upgradePrompt.reason}
        onClose={closeUpgradePrompt}
      />
    </ScreenContainer>
  );
}

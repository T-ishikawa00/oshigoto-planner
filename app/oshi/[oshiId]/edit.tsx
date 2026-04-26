import * as ImagePicker from "expo-image-picker";
import { router, useLocalSearchParams } from "expo-router";
import { useState } from "react";
import { Alert } from "react-native";

import { OshiFormFields } from "@/components/forms/OshiFormFields";
import { AppButton } from "@/components/ui/AppButton";
import { EmptyState } from "@/components/ui/EmptyState";
import { ScreenContainer } from "@/components/ui/ScreenContainer";
import { validateOshiInput } from "@/lib/validators/oshi-validator";
import { useOshiStore } from "@/store/oshi-store";

export default function EditOshiScreen() {
  const params = useLocalSearchParams<{ oshiId: string }>();
  const oshiId = params.oshiId;
  const oshis = useOshiStore((state) => state.oshis);
  const updateOshi = useOshiStore((state) => state.updateOshi);
  const oshi = oshis.find((item) => item.id === oshiId);

  const [name, setName] = useState(oshi?.name ?? "");
  const [photoUri, setPhotoUri] = useState(oshi?.photoUri ?? "");
  const [groupName, setGroupName] = useState(oshi?.groupName ?? "");
  const [memo, setMemo] = useState(oshi?.memo ?? "");

  if (!oshi) {
    return (
      <ScreenContainer>
        <EmptyState title="推しが見つかりません" />
      </ScreenContainer>
    );
  }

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

    updateOshi(oshi.id, {
      name,
      photoUri,
      groupName,
      memo
    });
    router.replace("/oshi");
  };

  return (
    <ScreenContainer>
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
      <AppButton title="更新" onPress={onSubmit} />
    </ScreenContainer>
  );
}

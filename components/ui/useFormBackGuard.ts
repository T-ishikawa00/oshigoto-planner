import { router, useNavigation } from "expo-router";
import { useCallback, useEffect, useRef } from "react";
import { Alert } from "react-native";

type Props = {
  isDirty: boolean;
  fallbackHref: string;
  returnToHref?: string | null;
};

export const useFormBackGuard = ({ isDirty, fallbackHref, returnToHref }: Props) => {
  const navigation = useNavigation();
  const allowLeaveRef = useRef(false);

  const leaveForm = useCallback(() => {
    allowLeaveRef.current = true;

    if (returnToHref) {
      router.replace(returnToHref as never);
      return;
    }

    if (navigation.canGoBack()) {
      navigation.goBack();
      return;
    }

    router.replace(fallbackHref as never);
  }, [fallbackHref, navigation, returnToHref]);

  const confirmDiscard = useCallback(
    () =>
      Alert.alert("入力内容を破棄しますか？", "保存していない内容は失われます。", [
        { text: "戻らない", style: "cancel" },
        {
          text: "破棄して戻る",
          style: "destructive",
          onPress: leaveForm
        }
      ]),
    [leaveForm]
  );

  const handleBack = useCallback(() => {
    if (!isDirty) {
      leaveForm();
      return;
    }

    confirmDiscard();
  }, [confirmDiscard, isDirty, leaveForm]);

  const allowNextNavigation = useCallback(() => {
    allowLeaveRef.current = true;
  }, []);

  useEffect(() => {
    const unsubscribe = navigation.addListener("beforeRemove", (event) => {
      if (!isDirty || allowLeaveRef.current) {
        return;
      }

      event.preventDefault();
      confirmDiscard();
    });

    return unsubscribe;
  }, [confirmDiscard, isDirty, navigation]);

  return {
    allowNextNavigation,
    handleBack
  };
};

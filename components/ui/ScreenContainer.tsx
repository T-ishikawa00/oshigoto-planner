import { type PropsWithChildren, type RefObject } from "react";
import {
  KeyboardAvoidingView,
  Platform,
  SafeAreaView,
  ScrollView,
  StyleSheet,
  type ViewStyle,
  View
} from "react-native";

import { uiColors, uiSpacing } from "@/lib/theme/tokens";

type Props = PropsWithChildren<{
  scroll?: boolean;
  contentStyle?: ViewStyle;
  scrollRef?: RefObject<ScrollView | null>;
}>;

export const ScreenContainer = ({ children, scroll = true, contentStyle, scrollRef }: Props) => {
  const content = <View style={[styles.content, contentStyle]}>{children}</View>;

  return (
    <SafeAreaView style={styles.safeArea}>
      <KeyboardAvoidingView
        behavior={Platform.OS === "ios" ? "padding" : undefined}
        style={styles.flex}
      >
        {scroll ? (
          <ScrollView ref={scrollRef} style={styles.flex}>
            {content}
          </ScrollView>
        ) : (
          content
        )}
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
    backgroundColor: uiColors.background
  },
  flex: {
    flex: 1
  },
  content: {
    paddingHorizontal: uiSpacing.screenHorizontal,
    paddingVertical: uiSpacing.screenVertical,
    gap: uiSpacing.sectionGap
  }
});

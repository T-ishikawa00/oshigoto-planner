import Constants from "expo-constants";
import { router } from "expo-router";
import { Alert, StyleSheet, Text } from "react-native";

import { FreePlanBannerAd } from "@/components/ads/FreePlanBannerAd";
import { SettingsPremiumEntry } from "@/components/settings/SettingsPremiumEntry";
import { SettingsRowItem } from "@/components/settings/SettingsRowItem";
import { SettingsSectionList } from "@/components/settings/SettingsSectionList";
import { ScreenContainer } from "@/components/ui/ScreenContainer";
import { usePlanEntitlements } from "@/hooks/use-plan-entitlements";
import { PLAN_LABELS, PREMIUM_STATUS_LABELS } from "@/lib/constants/display-labels";
import {
  SHOW_MONETIZATION_FEATURES,
  SHOW_NOTIFICATION_SETTINGS
} from "@/lib/constants/release-mode";
import { uiTextStyles } from "@/lib/theme/tokens";
import { usePlanStore } from "@/store/plan-store";

export default function SettingsScreen() {
  const planState = usePlanStore((state) => state.planState);
  const { effectivePlan, adsRemoved } = usePlanEntitlements();
  const version = Constants.expoConfig?.version ?? "0.1.0";
  const currentPlanLabel = PLAN_LABELS[effectivePlan];
  const currentStatusLabel = PREMIUM_STATUS_LABELS[planState.premiumStatus];

  return (
    <ScreenContainer contentStyle={styles.content}>
      <Text style={styles.screenTitle}>設定</Text>

      {SHOW_MONETIZATION_FEATURES ? (
        <SettingsPremiumEntry currentPlanLabel={currentPlanLabel} onPress={() => router.push("/plan")} />
      ) : null}

      <SettingsSectionList title="アカウント">
        <SettingsRowItem
          icon="people-outline"
          label="推しリスト"
          note="登録している推しを管理できます"
          onPress={() => router.push("/oshi?returnTo=/settings")}
          isLast={!SHOW_MONETIZATION_FEATURES}
        />
        {SHOW_MONETIZATION_FEATURES ? (
          <>
            <SettingsRowItem
              icon="sparkles-outline"
              label="プラン・特典"
              value={currentPlanLabel}
              note="使える機能を確認できます"
              onPress={() => router.push("/plan")}
            />
            <SettingsRowItem
              icon="card-outline"
              label="現在のプラン状態"
              value={currentStatusLabel}
              isLast
            />
          </>
        ) : null}
      </SettingsSectionList>

      <SettingsSectionList title="表示">
        <SettingsRowItem icon="color-palette-outline" label="テーマ" value="固定" />
        <SettingsRowItem icon="language-outline" label="表示言語" value="日本語" isLast />
      </SettingsSectionList>

      {SHOW_NOTIFICATION_SETTINGS ? (
        <SettingsSectionList title="通知">
          <SettingsRowItem
            icon="notifications-outline"
            label="通知設定"
            note="予定や締切の通知を管理します"
            onPress={() => Alert.alert("通知設定", "予定や締切の通知を管理します。")}
            isLast
          />
        </SettingsSectionList>
      ) : null}

      <SettingsSectionList title="アプリ情報">
        <SettingsRowItem
          icon="information-circle-outline"
          label="このアプリについて"
          onPress={() =>
            Alert.alert(
              "おしかつマネージャー",
              "推し活の予定、支出、グッズを端末内で管理するアプリです。"
            )
          }
        />
        <SettingsRowItem
          icon="document-text-outline"
          label="利用規約"
          onPress={() =>
            Alert.alert(
              "利用規約",
              "登録する名前、画像、メモには、利用者が使用できる内容を入力してください。"
            )
          }
        />
        <SettingsRowItem
          icon="shield-checkmark-outline"
          label="プライバシーポリシー"
          onPress={() =>
            Alert.alert(
              "プライバシーポリシー",
              "入力した情報と選択した写真は、利用者の端末内に保存されます。ログインや外部送信は行いません。"
            )
          }
        />
        <SettingsRowItem icon="code-slash-outline" label="バージョン" value={version} isLast />
      </SettingsSectionList>

      {SHOW_MONETIZATION_FEATURES && !adsRemoved ? <FreePlanBannerAd /> : null}
    </ScreenContainer>
  );
}

const styles = StyleSheet.create({
  content: {
    gap: 18
  },
  screenTitle: {
    ...uiTextStyles.screenTitle
  }
});

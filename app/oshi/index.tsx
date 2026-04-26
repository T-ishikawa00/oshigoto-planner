import { router, useLocalSearchParams } from "expo-router";
import { StyleSheet, Text, View } from "react-native";

import { OshiListItem } from "@/components/settings/OshiListItem";
import { AppButton } from "@/components/ui/AppButton";
import { EmptyState } from "@/components/ui/EmptyState";
import { ScreenContainer } from "@/components/ui/ScreenContainer";
import { SectionBlock } from "@/components/ui/SectionBlock";
import { UpgradePromptSheet } from "@/components/ui/UpgradePromptSheet";
import { usePlanEntitlements } from "@/hooks/use-plan-entitlements";
import { uiTextStyles } from "@/lib/theme/tokens";
import { useOshiStore } from "@/store/oshi-store";
import { useUiStore } from "@/store/ui-store";

const VALID_RETURN_TO = new Set(["/", "/events", "/report", "/settings"]);

const resolveReturnTo = (value: string | string[] | undefined): string => {
  const route = Array.isArray(value) ? value[0] : value;
  return route && VALID_RETURN_TO.has(route) ? route : "/";
};

export default function OshiManagementScreen() {
  const { returnTo } = useLocalSearchParams<{ returnTo?: string }>();
  const oshis = useOshiStore((state) => state.oshis);
  const currentOshiId = useOshiStore((state) => state.currentOshiId);
  const setCurrentOshi = useOshiStore((state) => state.setCurrentOshi);
  const archiveOshi = useOshiStore((state) => state.archiveOshi);
  const restoreOshi = useOshiStore((state) => state.restoreOshi);
  const upgradePrompt = useUiStore((state) => state.upgradePrompt);
  const openUpgradePrompt = useUiStore((state) => state.openUpgradePrompt);
  const closeUpgradePrompt = useUiStore((state) => state.closeUpgradePrompt);
  const { canCreateMoreOshi } = usePlanEntitlements();
  const resolvedReturnTo = resolveReturnTo(returnTo);

  const active = oshis.filter((item) => !item.isArchived).sort((a, b) => a.sortOrder - b.sortOrder);
  const archived = oshis.filter((item) => item.isArchived).sort((a, b) => a.sortOrder - b.sortOrder);

  return (
    <ScreenContainer>
      <Text style={styles.screenTitle}>推し管理</Text>

      <AppButton
        title="推しを追加"
        onPress={() => {
          if (!canCreateMoreOshi) {
            openUpgradePrompt("oshi_limit");
            return;
          }
          router.push("/oshi/new");
        }}
      />

      <SectionBlock title="アクティブ推し">
        {active.length === 0 ? (
          <EmptyState title="推しが未登録です" />
        ) : (
          <View style={styles.list}>
            {active.map((oshi) => (
              <OshiListItem
                key={oshi.id}
                oshi={oshi}
                isCurrent={oshi.id === currentOshiId}
                onSetCurrent={() => {
                  setCurrentOshi(oshi.id);
                  router.replace(resolvedReturnTo as never);
                }}
                onEdit={() => router.push(`/oshi/${oshi.id}/edit`)}
                onArchiveToggle={() => archiveOshi(oshi.id)}
              />
            ))}
          </View>
        )}
      </SectionBlock>

      <SectionBlock title="アーカイブ">
        {archived.length === 0 ? (
          <EmptyState title="アーカイブ済みの推しはありません" />
        ) : (
          <View style={styles.list}>
            {archived.map((oshi) => (
              <OshiListItem
                key={oshi.id}
                oshi={oshi}
                isCurrent={false}
                onSetCurrent={() => undefined}
                onEdit={() => router.push(`/oshi/${oshi.id}/edit`)}
                onArchiveToggle={() => restoreOshi(oshi.id)}
              />
            ))}
          </View>
        )}
      </SectionBlock>

      <UpgradePromptSheet
        visible={upgradePrompt.isVisible}
        reason={upgradePrompt.reason}
        onClose={closeUpgradePrompt}
      />
    </ScreenContainer>
  );
}

const styles = StyleSheet.create({
  screenTitle: {
    ...uiTextStyles.screenTitle
  },
  list: {
    gap: 8
  }
});

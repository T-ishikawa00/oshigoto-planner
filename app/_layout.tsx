import { Stack } from "expo-router";

import { useAdMobInitialization } from "@/hooks/use-admob";
import { useRevenueCat } from "@/hooks/use-revenuecat";
import {
  TrackingTransparencyProvider,
  useTrackingTransparency
} from "@/hooks/use-tracking-transparency";
import { SHOW_MONETIZATION_FEATURES } from "@/lib/constants/release-mode";
import { uiColors } from "@/lib/theme/tokens";

const RootLayoutContent = () => {
  const trackingTransparency = useTrackingTransparency();

  useRevenueCat({ autoRefresh: trackingTransparency.hasResolved });
  useAdMobInitialization({ enabled: trackingTransparency.canLoadAds });

  return (
    <Stack
      screenOptions={{
        headerTitleAlign: "left",
        headerStyle: { backgroundColor: uiColors.surface },
        headerShadowVisible: false,
        headerTintColor: uiColors.text,
        headerBackTitle: "戻る"
      }}
    >
      <Stack.Screen name="(tabs)" options={{ headerShown: false }} />
      <Stack.Screen name="events/new" options={{ title: "イベント追加" }} />
      <Stack.Screen name="events/[eventId]/index" options={{ title: "イベント詳細" }} />
      <Stack.Screen name="events/[eventId]/edit" options={{ title: "イベント編集" }} />
      <Stack.Screen name="events/[eventId]/expense/new" options={{ title: "支出追加" }} />
      <Stack.Screen
        name="events/[eventId]/expense/[expenseId]/edit"
        options={{ title: "支出編集" }}
      />
      <Stack.Screen name="events/[eventId]/goods/new" options={{ title: "グッズ追加" }} />
      <Stack.Screen name="events/[eventId]/goods/[goodsId]/edit" options={{ title: "グッズ編集" }} />
      <Stack.Screen name="oshi/index" options={{ title: "推し管理" }} />
      <Stack.Screen name="oshi/new" options={{ title: "推し追加" }} />
      <Stack.Screen name="oshi/[oshiId]/edit" options={{ title: "推し編集" }} />
      <Stack.Screen
        name="plan/index"
        options={{ title: SHOW_MONETIZATION_FEATURES ? "プラン" : "利用状況" }}
      />
    </Stack>
  );
};

export default function RootLayout() {
  return (
    <TrackingTransparencyProvider>
      <RootLayoutContent />
    </TrackingTransparencyProvider>
  );
}

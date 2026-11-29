import Ionicons from "@expo/vector-icons/Ionicons";
import { Tabs } from "expo-router";

import { ENABLE_BENEFITS_TAB } from "@/lib/constants/release-mode";
import { uiColors } from "@/lib/theme/tokens";

const tabIcons = {
  index: {
    active: "home",
    inactive: "home-outline"
  },
  events: {
    active: "calendar",
    inactive: "calendar-outline"
  },
  report: {
    active: "bar-chart",
    inactive: "bar-chart-outline"
  },
  benefits: {
    active: "gift",
    inactive: "gift-outline"
  },
  settings: {
    active: "settings",
    inactive: "settings-outline"
  }
} as const;

export default function TabsLayout() {
  return (
    <Tabs
      screenOptions={({ route }) => ({
        headerShown: false,
        tabBarActiveTintColor: uiColors.accentDark,
        tabBarInactiveTintColor: uiColors.textMuted,
        tabBarStyle: {
          backgroundColor: uiColors.surface,
          borderTopColor: uiColors.border,
          borderTopWidth: 1,
          height: 68,
          paddingBottom: 8,
          paddingTop: 6
        },
        tabBarLabelStyle: {
          fontSize: 11,
          fontWeight: "500",
          marginTop: -2
        },
        tabBarIcon: ({ color, size, focused }) => {
          const iconName =
            tabIcons[route.name as keyof typeof tabIcons][focused ? "active" : "inactive"];
          return <Ionicons name={iconName} size={size} color={color} />;
        }
      })}
    >
      <Tabs.Screen name="index" options={{ title: "ホーム" }} />
      <Tabs.Screen name="events" options={{ title: "カレンダー" }} />
      <Tabs.Screen name="report" options={{ title: "レポート" }} />
      <Tabs.Screen
        name="benefits"
        options={ENABLE_BENEFITS_TAB ? { title: "特典" } : { href: null }}
      />
      <Tabs.Screen name="settings" options={{ title: "設定" }} />
    </Tabs>
  );
}

import Constants from "expo-constants";

// B案開発中は課金・広告・特典導線を表示し、提出直前に安全モードへ戻せる形を維持します。
declare const process: {
  env?: {
    EXPO_PUBLIC_ENABLE_REVENUECAT?: string;
  };
};

const readPublicBoolean = (
  value: boolean | string | null | undefined,
  fallback: boolean
): boolean => {
  if (typeof value === "boolean") {
    return value;
  }
  if (value === "true") {
    return true;
  }
  if (value === "false") {
    return false;
  }
  return fallback;
};

export const APP_RELEASE_MODE = false;

export const ENABLE_BENEFITS_TAB = true;
export const SHOW_MONETIZATION_FEATURES = true;
export const SHOW_NOTIFICATION_SETTINGS = false;
export const SHOW_DEV_PLAN_CONTROLS = false;

const runtimeEnableRevenueCat = Constants.expoConfig?.extra?.enableRevenueCat;

export const ENABLE_REVENUECAT = readPublicBoolean(
  typeof process !== "undefined" ? process.env?.EXPO_PUBLIC_ENABLE_REVENUECAT : undefined,
  readPublicBoolean(runtimeEnableRevenueCat, true)
);

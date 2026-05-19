import Constants from "expo-constants";
import { Platform } from "react-native";

import { SHOW_MONETIZATION_FEATURES } from "@/lib/constants/release-mode";

declare const process: {
  env?: {
    EXPO_PUBLIC_ADMOB_USE_TEST_ADS?: string;
    EXPO_PUBLIC_ADMOB_IOS_BANNER_UNIT_ID?: string;
    EXPO_PUBLIC_ADMOB_IOS_REWARDED_UNIT_ID?: string;
  };
};

type AdMobExtra = {
  useTestAds?: boolean;
  iosAppIdConfigured?: boolean;
  iosBannerUnitId?: string;
  iosRewardedUnitId?: string;
};

type AdMobTestIds = {
  ADAPTIVE_BANNER: string;
  REWARDED: string;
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

const readPublicString = (value: string | null | undefined): string => value?.trim() ?? "";

const runtimeAdMobExtra = Constants.expoConfig?.extra?.adMob as AdMobExtra | undefined;

const processUseTestAds =
  typeof process !== "undefined" ? process.env?.EXPO_PUBLIC_ADMOB_USE_TEST_ADS : undefined;
const hasProcessUseTestAds = processUseTestAds !== undefined;

export const ENABLE_ADMOB =
  SHOW_MONETIZATION_FEATURES && Platform.OS !== "web" && Constants.appOwnership !== "expo";

export const USE_ADMOB_TEST_ADS = hasProcessUseTestAds
  ? readPublicBoolean(processUseTestAds, false)
  : runtimeAdMobExtra?.useTestAds === true;

const runtimeIosBannerUnitId = readPublicString(runtimeAdMobExtra?.iosBannerUnitId);
const runtimeIosRewardedUnitId = readPublicString(runtimeAdMobExtra?.iosRewardedUnitId);

export const ADMOB_IOS_BANNER_UNIT_ID = readPublicString(
  typeof process !== "undefined"
    ? process.env?.EXPO_PUBLIC_ADMOB_IOS_BANNER_UNIT_ID
    : runtimeIosBannerUnitId
) || runtimeIosBannerUnitId;

export const ADMOB_IOS_REWARDED_UNIT_ID = readPublicString(
  typeof process !== "undefined"
    ? process.env?.EXPO_PUBLIC_ADMOB_IOS_REWARDED_UNIT_ID
    : runtimeIosRewardedUnitId
) || runtimeIosRewardedUnitId;

export const getBannerAdUnitId = (testIds: AdMobTestIds): string | null => {
  if (!ENABLE_ADMOB) {
    return null;
  }
  if (USE_ADMOB_TEST_ADS) {
    return testIds.ADAPTIVE_BANNER;
  }
  if (Platform.OS === "ios" && ADMOB_IOS_BANNER_UNIT_ID) {
    return ADMOB_IOS_BANNER_UNIT_ID;
  }
  return null;
};

export const getRewardedAdUnitId = (testIds: AdMobTestIds): string | null => {
  if (!ENABLE_ADMOB) {
    return null;
  }
  if (USE_ADMOB_TEST_ADS) {
    return testIds.REWARDED;
  }
  if (Platform.OS === "ios" && ADMOB_IOS_REWARDED_UNIT_ID) {
    return ADMOB_IOS_REWARDED_UNIT_ID;
  }
  return null;
};

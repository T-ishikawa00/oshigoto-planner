import Constants from "expo-constants";
import { Platform } from "react-native";

import { SHOW_MONETIZATION_FEATURES } from "@/lib/constants/release-mode";

type AdMobExtra = {
  useTestAds?: boolean;
  enabled?: boolean;
  iosBannerUnitId?: string;
  iosRewardedUnitId?: string;
  iosAppOpenUnitId?: string;
};

type AdMobTestIds = {
  ADAPTIVE_BANNER: string;
  REWARDED: string;
  APP_OPEN: string;
};

const readPublicString = (value: string | null | undefined): string => value?.trim() ?? "";

const runtimeAdMobExtra = Constants.expoConfig?.extra?.adMob as AdMobExtra | undefined;

export const ENABLE_ADMOB =
  runtimeAdMobExtra?.enabled === true &&
  SHOW_MONETIZATION_FEATURES &&
  Platform.OS !== "web" &&
  Constants.appOwnership !== "expo";

const USE_ADMOB_TEST_ADS = runtimeAdMobExtra?.useTestAds === true;
const ADMOB_IOS_BANNER_UNIT_ID = readPublicString(runtimeAdMobExtra?.iosBannerUnitId);
const ADMOB_IOS_REWARDED_UNIT_ID = readPublicString(runtimeAdMobExtra?.iosRewardedUnitId);
const ADMOB_IOS_APP_OPEN_UNIT_ID = readPublicString(runtimeAdMobExtra?.iosAppOpenUnitId);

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

export const getAppOpenAdUnitId = (testIds: AdMobTestIds): string | null => {
  if (!ENABLE_ADMOB) {
    return null;
  }
  if (USE_ADMOB_TEST_ADS) {
    return testIds.APP_OPEN;
  }
  if (Platform.OS === "ios" && ADMOB_IOS_APP_OPEN_UNIT_ID) {
    return ADMOB_IOS_APP_OPEN_UNIT_ID;
  }
  return null;
};

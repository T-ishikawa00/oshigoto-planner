declare const process: {
  env: {
    EAS_BUILD?: string;
    EXPO_PUBLIC_ENABLE_REVENUECAT?: string;
    EXPO_PUBLIC_REVENUECAT_IOS_API_KEY?: string;
    EXPO_PUBLIC_ADMOB_USE_TEST_ADS?: string;
    EXPO_PUBLIC_ADMOB_IOS_APP_ID?: string;
    EXPO_PUBLIC_ADMOB_ANDROID_APP_ID?: string;
    EXPO_PUBLIC_ADMOB_IOS_BANNER_UNIT_ID?: string;
    EXPO_PUBLIC_ADMOB_IOS_REWARDED_UNIT_ID?: string;
    EXPO_PUBLIC_ADMOB_IOS_APP_OPEN_UNIT_ID?: string;
  };
};

type ExpoPlugin = string | [string, Record<string, unknown>];

type ExpoConfigInput = {
  config: {
    extra?: Record<string, unknown>;
    plugins?: ExpoPlugin[];
    [key: string]: unknown;
  };
};

const ADMOB_TEST_IOS_APP_ID = "ca-app-pub-3940256099942544~1458002511";
const ADMOB_TEST_ANDROID_APP_ID = "ca-app-pub-3940256099942544~3347511713";

const readPublicBoolean = (value: string | undefined, fallback: boolean): boolean => {
  const normalizedValue = value?.trim();
  if (normalizedValue === "true") {
    return true;
  }
  if (normalizedValue === "false") {
    return false;
  }
  return fallback;
};

const readPublicString = (value: string | undefined): string => value?.trim() ?? "";

const readExplicitTestAdsFlag = (value: string | undefined): boolean => value?.trim() === "true";

export default ({ config }: ExpoConfigInput) => {
  const enableRevenueCat = readPublicBoolean(process.env.EXPO_PUBLIC_ENABLE_REVENUECAT, true);
  const revenueCatIosApiKey = readPublicString(process.env.EXPO_PUBLIC_REVENUECAT_IOS_API_KEY);
  const useAdMobTestAds = readExplicitTestAdsFlag(process.env.EXPO_PUBLIC_ADMOB_USE_TEST_ADS);
  const configuredAdMobIosAppId = readPublicString(process.env.EXPO_PUBLIC_ADMOB_IOS_APP_ID);
  const configuredAdMobAndroidAppId = readPublicString(process.env.EXPO_PUBLIC_ADMOB_ANDROID_APP_ID);
  const adMobIosBannerUnitId = readPublicString(process.env.EXPO_PUBLIC_ADMOB_IOS_BANNER_UNIT_ID);
  const adMobIosRewardedUnitId = readPublicString(
    process.env.EXPO_PUBLIC_ADMOB_IOS_REWARDED_UNIT_ID
  );
  const adMobIosAppOpenUnitId = readPublicString(
    process.env.EXPO_PUBLIC_ADMOB_IOS_APP_OPEN_UNIT_ID
  );

  process.env.EXPO_PUBLIC_ENABLE_REVENUECAT = enableRevenueCat ? "true" : "false";

  if (process.env.EAS_BUILD === "true" && !enableRevenueCat) {
    throw new Error("EXPO_PUBLIC_ENABLE_REVENUECAT must be true for EAS archive builds.");
  }

  if (enableRevenueCat && process.env.EAS_BUILD === "true" && !revenueCatIosApiKey) {
    throw new Error(
      "EXPO_PUBLIC_REVENUECAT_IOS_API_KEY is required for EAS archive builds when RevenueCat is enabled."
    );
  }

  if (!useAdMobTestAds) {
    const missingAdMobProductionKeys = [
      ["EXPO_PUBLIC_ADMOB_IOS_APP_ID", configuredAdMobIosAppId],
      ["EXPO_PUBLIC_ADMOB_IOS_BANNER_UNIT_ID", adMobIosBannerUnitId],
      ["EXPO_PUBLIC_ADMOB_IOS_REWARDED_UNIT_ID", adMobIosRewardedUnitId]
    ]
      .filter(([, value]) => !value)
      .map(([key]) => key);

    if (missingAdMobProductionKeys.length > 0) {
      throw new Error(
        `Production AdMob config is incomplete. Missing: ${missingAdMobProductionKeys.join(
          ", "
        )}. Set EXPO_PUBLIC_ADMOB_USE_TEST_ADS=true only for development builds.`
      );
    }
  }

  const adMobIosAppId = useAdMobTestAds
    ? configuredAdMobIosAppId || ADMOB_TEST_IOS_APP_ID
    : configuredAdMobIosAppId;
  const adMobAndroidAppId = useAdMobTestAds
    ? configuredAdMobAndroidAppId || ADMOB_TEST_ANDROID_APP_ID
    : configuredAdMobAndroidAppId;

  return {
    ...config,
    plugins: [
      ...(config.plugins ?? []),
      [
        "react-native-google-mobile-ads",
        {
          iosAppId: adMobIosAppId,
          ...(adMobAndroidAppId ? { androidAppId: adMobAndroidAppId } : {})
        }
      ]
    ],
    // Static Expo app metadata is managed in app.json. Only public runtime config is injected here.
    extra: {
      ...config.extra,
      enableRevenueCat,
      revenueCatIosApiKey,
      adMob: {
        useTestAds: useAdMobTestAds,
        iosAppIdConfigured: Boolean(configuredAdMobIosAppId),
        iosBannerUnitId: adMobIosBannerUnitId,
        iosRewardedUnitId: adMobIosRewardedUnitId,
        iosAppOpenUnitId: adMobIosAppOpenUnitId
      }
    }
  };
};

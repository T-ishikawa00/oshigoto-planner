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
  if (value === "true") {
    return true;
  }
  if (value === "false") {
    return false;
  }
  return fallback;
};

const readPublicString = (value: string | undefined): string => value?.trim() ?? "";

export default ({ config }: ExpoConfigInput) => {
  const enableRevenueCat = readPublicBoolean(process.env.EXPO_PUBLIC_ENABLE_REVENUECAT, true);
  const revenueCatIosApiKey = readPublicString(process.env.EXPO_PUBLIC_REVENUECAT_IOS_API_KEY);
  const useAdMobTestAds = readPublicBoolean(
    process.env.EXPO_PUBLIC_ADMOB_USE_TEST_ADS,
    process.env.EAS_BUILD !== "true"
  );
  const configuredAdMobIosAppId = readPublicString(process.env.EXPO_PUBLIC_ADMOB_IOS_APP_ID);
  const configuredAdMobAndroidAppId = readPublicString(process.env.EXPO_PUBLIC_ADMOB_ANDROID_APP_ID);
  const adMobIosBannerUnitId = readPublicString(process.env.EXPO_PUBLIC_ADMOB_IOS_BANNER_UNIT_ID);
  const adMobIosRewardedUnitId = readPublicString(
    process.env.EXPO_PUBLIC_ADMOB_IOS_REWARDED_UNIT_ID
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

  if (process.env.EAS_BUILD === "true" && !configuredAdMobIosAppId) {
    console.warn(
      "EXPO_PUBLIC_ADMOB_IOS_APP_ID is not set. The iOS native config will use Google's test App ID to avoid an SDK startup crash, and production ads will stay hidden until production unit IDs are configured."
    );
  }

  return {
    ...config,
    plugins: [
      ...(config.plugins ?? []),
      [
        "expo-tracking-transparency",
        {
          userTrackingPermission:
            "広告の配信、効果測定、不正防止のために広告識別子が使用される場合があります。"
        }
      ],
      [
        "react-native-google-mobile-ads",
        {
          iosAppId: configuredAdMobIosAppId || ADMOB_TEST_IOS_APP_ID,
          androidAppId: configuredAdMobAndroidAppId || ADMOB_TEST_ANDROID_APP_ID,
          userTrackingUsageDescription:
            "広告の配信、効果測定、不正防止のために広告識別子が使用される場合があります。"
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
        iosRewardedUnitId: adMobIosRewardedUnitId
      }
    }
  };
};

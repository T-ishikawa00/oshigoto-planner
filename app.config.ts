declare const process: {
  env: {
    EAS_BUILD?: string;
    EXPO_PUBLIC_ENABLE_REVENUECAT?: string;
    EXPO_PUBLIC_REVENUECAT_IOS_API_KEY?: string;
  };
};

type ExpoConfigInput = {
  config: {
    extra?: Record<string, unknown>;
    [key: string]: unknown;
  };
};

const readPublicBoolean = (value: string | undefined, fallback: boolean): boolean => {
  if (value === "true") {
    return true;
  }
  if (value === "false") {
    return false;
  }
  return fallback;
};

export default ({ config }: ExpoConfigInput) => {
  const enableRevenueCat = readPublicBoolean(process.env.EXPO_PUBLIC_ENABLE_REVENUECAT, true);
  const revenueCatIosApiKey = process.env.EXPO_PUBLIC_REVENUECAT_IOS_API_KEY?.trim() ?? "";

  process.env.EXPO_PUBLIC_ENABLE_REVENUECAT = enableRevenueCat ? "true" : "false";

  if (process.env.EAS_BUILD === "true" && !enableRevenueCat) {
    throw new Error("EXPO_PUBLIC_ENABLE_REVENUECAT must be true for EAS archive builds.");
  }

  if (enableRevenueCat && process.env.EAS_BUILD === "true" && !revenueCatIosApiKey) {
    throw new Error(
      "EXPO_PUBLIC_REVENUECAT_IOS_API_KEY is required for EAS archive builds when RevenueCat is enabled."
    );
  }

  return {
    ...config,
    // Static Expo app metadata is managed in app.json. Only public runtime config is injected here.
    extra: {
      ...config.extra,
      enableRevenueCat,
      revenueCatIosApiKey
    }
  };
};

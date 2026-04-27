declare const process: {
  env: {
    EXPO_PUBLIC_REVENUECAT_IOS_API_KEY?: string;
  };
};

type ExpoConfigInput = {
  config: {
    extra?: Record<string, unknown>;
    [key: string]: unknown;
  };
};

export default ({ config }: ExpoConfigInput) => ({
  ...config,
  extra: {
    ...config.extra,
    revenueCatIosApiKey: process.env.EXPO_PUBLIC_REVENUECAT_IOS_API_KEY ?? ""
  }
});

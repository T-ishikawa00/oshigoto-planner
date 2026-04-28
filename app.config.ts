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
  // Static Expo app metadata is managed in app.json. Only public runtime config is injected here.
  extra: {
    ...config.extra,
    revenueCatIosApiKey: process.env.EXPO_PUBLIC_REVENUECAT_IOS_API_KEY ?? ""
  }
});

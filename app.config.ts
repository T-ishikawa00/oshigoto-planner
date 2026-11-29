import type { ConfigContext, ExpoConfig } from "expo/config";

export default ({ config }: ConfigContext): Partial<ExpoConfig> => ({
  ...config,
  plugins: [
    ...(config.plugins ?? []),
    [
      "react-native-google-mobile-ads",
      {
        iosAppId: "ca-app-pub-3940256099942544~1458002511",
        androidAppId: "ca-app-pub-3940256099942544~3347511713",
        delayAppMeasurementInit: true
      }
    ]
  ],
  extra: {
    ...config.extra,
    enableRevenueCat: false,
    adMob: { enabled: false, useTestAds: true }
  }
});

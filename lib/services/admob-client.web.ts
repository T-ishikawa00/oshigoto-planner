export const getGoogleMobileAdsModule: typeof import("./admob-client").getGoogleMobileAdsModule =
  () => null;

export const initializeAdMob: typeof import("./admob-client").initializeAdMob = async () => ({
  isInitialized: false,
  reason: "disabled"
});

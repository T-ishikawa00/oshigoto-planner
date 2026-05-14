import { ENABLE_ADMOB } from "@/lib/constants/admob";

type GoogleMobileAdsModule = typeof import("react-native-google-mobile-ads");

type AdMobInitializationResult = {
  isInitialized: boolean;
  reason?: "disabled" | "module_unavailable" | "initialize_failed";
};

let googleMobileAdsModule: GoogleMobileAdsModule | null | undefined;
let initializationPromise: Promise<AdMobInitializationResult> | null = null;

export const getGoogleMobileAdsModule = (): GoogleMobileAdsModule | null => {
  if (!ENABLE_ADMOB) {
    return null;
  }

  if (googleMobileAdsModule !== undefined) {
    return googleMobileAdsModule;
  }

  try {
    googleMobileAdsModule = require("react-native-google-mobile-ads") as GoogleMobileAdsModule;
    return googleMobileAdsModule;
  } catch (error) {
    console.warn("[AdMob:module_unavailable]", error);
    googleMobileAdsModule = null;
    return null;
  }
};

export const initializeAdMob = async (): Promise<AdMobInitializationResult> => {
  if (!ENABLE_ADMOB) {
    return { isInitialized: false, reason: "disabled" };
  }

  if (initializationPromise) {
    return initializationPromise;
  }

  initializationPromise = (async () => {
    const googleMobileAds = getGoogleMobileAdsModule();
    if (!googleMobileAds) {
      return { isInitialized: false, reason: "module_unavailable" };
    }

    try {
      await googleMobileAds.default().setRequestConfiguration({
        maxAdContentRating: googleMobileAds.MaxAdContentRating.PG,
        tagForChildDirectedTreatment: false,
        tagForUnderAgeOfConsent: false,
        testDeviceIdentifiers: ["EMULATOR"]
      });
      await googleMobileAds.default().initialize();
      return { isInitialized: true };
    } catch (error) {
      console.warn("[AdMob:initialize_failed]", error);
      initializationPromise = null;
      return { isInitialized: false, reason: "initialize_failed" };
    }
  })();

  return initializationPromise;
};


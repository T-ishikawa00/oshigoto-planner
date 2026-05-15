import { useState } from "react";
import { StyleSheet, View } from "react-native";

import { useTrackingTransparency } from "@/hooks/use-tracking-transparency";
import { getBannerAdUnitId } from "@/lib/constants/admob";
import { getGoogleMobileAdsModule } from "@/lib/services/admob-client";
import { uiColors, uiSpacing } from "@/lib/theme/tokens";

export const FreePlanBannerAd = () => {
  const [isHidden, setIsHidden] = useState(false);
  const { canLoadAds } = useTrackingTransparency();

  if (!canLoadAds) {
    return null;
  }

  const googleMobileAds = getGoogleMobileAdsModule();
  const adUnitId = googleMobileAds ? getBannerAdUnitId(googleMobileAds.TestIds) : null;

  if (!googleMobileAds || !adUnitId || isHidden) {
    return null;
  }

  const BannerAd = googleMobileAds.BannerAd;

  return (
    <View style={styles.container}>
      <BannerAd
        unitId={adUnitId}
        size={googleMobileAds.BannerAdSize.ANCHORED_ADAPTIVE_BANNER}
        requestOptions={{
          requestNonPersonalizedAdsOnly: true
        }}
        onAdFailedToLoad={(error) => {
          console.warn("[AdMob:banner_load_failed]", error);
          setIsHidden(true);
        }}
      />
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    borderTopWidth: 1,
    borderTopColor: uiColors.border,
    alignItems: "center",
    paddingHorizontal: 0,
    paddingVertical: uiSpacing.sm
  }
});

import { useCallback, useEffect, useRef, useState } from "react";

import { useTrackingTransparency } from "@/hooks/use-tracking-transparency";
import { getRewardedAdUnitId } from "@/lib/constants/admob";
import { getGoogleMobileAdsModule } from "@/lib/services/admob-client";

type RewardedAdStatus = "unavailable" | "loading" | "ready" | "showing" | "failed";

type UseRewardedSupportPointAdOptions = {
  enabled: boolean;
  onEarnedReward: () => void;
};

export const useRewardedSupportPointAd = ({
  enabled,
  onEarnedReward
}: UseRewardedSupportPointAdOptions) => {
  const { canLoadAds } = useTrackingTransparency();
  const [status, setStatus] = useState<RewardedAdStatus>("unavailable");
  const [reloadKey, setReloadKey] = useState(0);
  const rewardedAdRef = useRef<import("react-native-google-mobile-ads").RewardedAd | null>(null);
  const earnedRewardRef = useRef(false);

  useEffect(() => {
    if (!enabled || !canLoadAds) {
      rewardedAdRef.current = null;
      setStatus("unavailable");
      return;
    }

    const googleMobileAds = getGoogleMobileAdsModule();
    const adUnitId = googleMobileAds ? getRewardedAdUnitId(googleMobileAds.TestIds) : null;
    if (!googleMobileAds || !adUnitId) {
      rewardedAdRef.current = null;
      setStatus("unavailable");
      return;
    }

    setStatus("loading");
    earnedRewardRef.current = false;

    const rewardedAd = googleMobileAds.RewardedAd.createForAdRequest(adUnitId, {
      requestNonPersonalizedAdsOnly: true
    });
    rewardedAdRef.current = rewardedAd;

    const unsubscribeLoaded = rewardedAd.addAdEventListener(
      googleMobileAds.RewardedAdEventType.LOADED,
      () => {
        setStatus("ready");
      }
    );
    const unsubscribeEarned = rewardedAd.addAdEventListener(
      googleMobileAds.RewardedAdEventType.EARNED_REWARD,
      () => {
        if (earnedRewardRef.current) {
          return;
        }
        earnedRewardRef.current = true;
        onEarnedReward();
      }
    );
    const unsubscribeClosed = rewardedAd.addAdEventListener(
      googleMobileAds.AdEventType.CLOSED,
      () => {
        setStatus("loading");
        setReloadKey((current) => current + 1);
      }
    );
    const unsubscribeError = rewardedAd.addAdEventListener(
      googleMobileAds.AdEventType.ERROR,
      (error) => {
        console.warn("[AdMob:rewarded_load_failed]", error);
        setStatus("failed");
      }
    );

    try {
      rewardedAd.load();
    } catch (error) {
      console.warn("[AdMob:rewarded_load_exception]", error);
      setStatus("failed");
    }

    return () => {
      unsubscribeLoaded();
      unsubscribeEarned();
      unsubscribeClosed();
      unsubscribeError();
      if (rewardedAdRef.current === rewardedAd) {
        rewardedAdRef.current = null;
      }
    };
  }, [canLoadAds, enabled, onEarnedReward, reloadKey]);

  const show = useCallback((): boolean => {
    const rewardedAd = rewardedAdRef.current;
    if (!rewardedAd || status !== "ready") {
      return false;
    }

    try {
      setStatus("showing");
      rewardedAd.show();
      return true;
    } catch (error) {
      console.warn("[AdMob:rewarded_show_failed]", error);
      setStatus("failed");
      return false;
    }
  }, [status]);

  return {
    status,
    isReady: status === "ready",
    show
  };
};

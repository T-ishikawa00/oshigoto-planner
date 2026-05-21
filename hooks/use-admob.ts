import { usePathname } from "expo-router";
import { useCallback, useEffect, useRef, useState } from "react";
import {
  AppState,
  InteractionManager,
  Keyboard,
  Platform,
  type AppStateStatus
} from "react-native";

import { getAppOpenAdUnitId } from "@/lib/constants/admob";
import { STORAGE_KEYS } from "@/lib/constants/storage-keys";
import { getGoogleMobileAdsModule, initializeAdMob } from "@/lib/services/admob-client";
import { useOshiStore } from "@/store/oshi-store";
import { usePlanStore } from "@/store/plan-store";
import { useUiStore } from "@/store/ui-store";
import { loadFromStorage, saveToStorage } from "@/utils/storage";

export type AdMobStatus = "idle" | "ready" | "disabled" | "error";

type AppOpenAdStorage = {
  hasCompletedFirstLaunch: boolean;
  lastShownAt: string | null;
};

type AppOpenAdGateState = {
  enabled: boolean;
  adMobStatus: AdMobStatus;
  isBlockedRoute: boolean;
  isKeyboardVisible: boolean;
  isOnboarding: boolean;
  isStoreReady: boolean;
  isModalVisible: boolean;
  planSyncStatus: ReturnType<typeof usePlanStore.getState>["syncStatus"];
};

type UseAppOpenAdOptions = {
  enabled: boolean;
  adMobStatus: AdMobStatus;
};

const APP_OPEN_COOLDOWN_MS = 24 * 60 * 60 * 1000;
const STARTUP_SHOW_DELAY_MS = 2400;
const RESUME_SHOW_DELAY_MS = 1200;

const defaultAppOpenAdStorage: AppOpenAdStorage = {
  hasCompletedFirstLaunch: false,
  lastShownAt: null
};

const isTimestampWithinCooldown = (value: string | null, now: number): boolean => {
  if (!value) {
    return false;
  }
  const parsed = Date.parse(value);
  return Number.isFinite(parsed) && now - parsed < APP_OPEN_COOLDOWN_MS;
};

const isInputFormRoute = (pathname: string): boolean =>
  pathname.endsWith("/new") || pathname.endsWith("/edit");

const isRouteBlockedForAppOpenAd = (pathname: string): boolean =>
  pathname === "/plan" || isInputFormRoute(pathname);

const canPassRuntimeGate = (gate: AppOpenAdGateState): boolean =>
  gate.enabled &&
  gate.adMobStatus === "ready" &&
  gate.isStoreReady &&
  gate.planSyncStatus !== "loading" &&
  !gate.isBlockedRoute &&
  !gate.isKeyboardVisible &&
  !gate.isOnboarding &&
  !gate.isModalVisible;

export const useAdMobInitialization = () => {
  const [status, setStatus] = useState<AdMobStatus>("idle");

  useEffect(() => {
    let isActive = true;

    void initializeAdMob().then((result) => {
      if (!isActive) {
        return;
      }
      if (result.isInitialized) {
        setStatus("ready");
        return;
      }
      setStatus(result.reason === "disabled" ? "disabled" : "error");
    });

    return () => {
      isActive = false;
    };
  }, []);

  return status;
};

export const useAppOpenAd = ({ enabled, adMobStatus }: UseAppOpenAdOptions) => {
  const pathname = usePathname();
  const activeOshiCount = useOshiStore(
    (state) => state.oshis.filter((oshi) => !oshi.isArchived).length
  );
  const planSyncStatus = usePlanStore((state) => state.syncStatus);
  const isUpgradePromptVisible = useUiStore((state) => state.upgradePrompt.isVisible);

  const [isKeyboardVisible, setIsKeyboardVisible] = useState(false);
  const [hasPlanStoreHydrated, setHasPlanStoreHydrated] = useState(() =>
    usePlanStore.persist.hasHydrated()
  );
  const [hasOshiStoreHydrated, setHasOshiStoreHydrated] = useState(() =>
    useOshiStore.persist.hasHydrated()
  );

  const adRef = useRef<import("react-native-google-mobile-ads").AppOpenAd | null>(null);
  const cleanupAdListenersRef = useRef<(() => void) | null>(null);
  const gateRef = useRef<AppOpenAdGateState>({
    enabled,
    adMobStatus,
    isBlockedRoute: true,
    isKeyboardVisible: false,
    isOnboarding: true,
    isStoreReady: false,
    isModalVisible: false,
    planSyncStatus
  });
  const hasCheckedFirstLaunchRef = useRef(false);
  const isFirstLaunchSessionRef = useRef(true);
  const isLoadingRef = useRef(false);
  const isShowingRef = useRef(false);
  const showTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const interactionTaskRef = useRef<{ cancel: () => void } | null>(null);
  const appStateRef = useRef<AppStateStatus>(AppState.currentState);

  useEffect(() => {
    const unsubscribePlanHydration = usePlanStore.persist.onFinishHydration(() => {
      setHasPlanStoreHydrated(true);
    });
    const unsubscribeOshiHydration = useOshiStore.persist.onFinishHydration(() => {
      setHasOshiStoreHydrated(true);
    });

    setHasPlanStoreHydrated(usePlanStore.persist.hasHydrated());
    setHasOshiStoreHydrated(useOshiStore.persist.hasHydrated());

    return () => {
      unsubscribePlanHydration();
      unsubscribeOshiHydration();
    };
  }, []);

  useEffect(() => {
    const showSubscription = Keyboard.addListener("keyboardDidShow", () => {
      setIsKeyboardVisible(true);
    });
    const hideSubscription = Keyboard.addListener("keyboardDidHide", () => {
      setIsKeyboardVisible(false);
    });

    return () => {
      showSubscription.remove();
      hideSubscription.remove();
    };
  }, []);

  useEffect(() => {
    gateRef.current = {
      enabled,
      adMobStatus,
      isBlockedRoute: isRouteBlockedForAppOpenAd(pathname),
      isKeyboardVisible,
      isOnboarding: activeOshiCount === 0,
      isStoreReady: hasPlanStoreHydrated && hasOshiStoreHydrated,
      isModalVisible: isUpgradePromptVisible,
      planSyncStatus
    };
  }, [
    activeOshiCount,
    adMobStatus,
    enabled,
    hasOshiStoreHydrated,
    hasPlanStoreHydrated,
    isKeyboardVisible,
    isUpgradePromptVisible,
    pathname,
    planSyncStatus
  ]);

  const clearPendingAttempt = useCallback(() => {
    if (showTimerRef.current) {
      clearTimeout(showTimerRef.current);
      showTimerRef.current = null;
    }
    if (interactionTaskRef.current) {
      interactionTaskRef.current.cancel();
      interactionTaskRef.current = null;
    }
  }, []);

  const cleanupAd = useCallback(() => {
    cleanupAdListenersRef.current?.();
    cleanupAdListenersRef.current = null;
    adRef.current = null;
    isLoadingRef.current = false;
  }, []);

  const markShown = useCallback(async () => {
    const currentState = await loadFromStorage(STORAGE_KEYS.appOpenAd, defaultAppOpenAdStorage);
    await saveToStorage(STORAGE_KEYS.appOpenAd, {
      ...currentState,
      hasCompletedFirstLaunch: true,
      lastShownAt: new Date().toISOString()
    });
  }, []);

  const ensureFirstLaunchState = useCallback(async (): Promise<boolean> => {
    if (hasCheckedFirstLaunchRef.current) {
      return isFirstLaunchSessionRef.current;
    }

    const currentState = await loadFromStorage(STORAGE_KEYS.appOpenAd, defaultAppOpenAdStorage);
    isFirstLaunchSessionRef.current = !currentState.hasCompletedFirstLaunch;
    hasCheckedFirstLaunchRef.current = true;

    if (!currentState.hasCompletedFirstLaunch) {
      await saveToStorage(STORAGE_KEYS.appOpenAd, {
        ...currentState,
        hasCompletedFirstLaunch: true
      });
    }

    return isFirstLaunchSessionRef.current;
  }, []);

  const canPassFrequencyGate = useCallback(async (): Promise<boolean> => {
    if (await ensureFirstLaunchState()) {
      return false;
    }

    const currentState = await loadFromStorage(STORAGE_KEYS.appOpenAd, defaultAppOpenAdStorage);
    return !isTimestampWithinCooldown(currentState.lastShownAt, Date.now());
  }, [ensureFirstLaunchState]);

  const attemptShow = useCallback(async () => {
    if (Platform.OS !== "ios" || isLoadingRef.current || isShowingRef.current) {
      return;
    }
    if (!canPassRuntimeGate(gateRef.current)) {
      return;
    }
    if (!(await canPassFrequencyGate())) {
      return;
    }

    const googleMobileAds = getGoogleMobileAdsModule();
    const adUnitId = googleMobileAds ? getAppOpenAdUnitId(googleMobileAds.TestIds) : null;
    if (!googleMobileAds || !adUnitId) {
      return;
    }

    try {
      isLoadingRef.current = true;
      const appOpenAd = googleMobileAds.AppOpenAd.createForAdRequest(adUnitId, {
        requestNonPersonalizedAdsOnly: true
      });
      adRef.current = appOpenAd;

      const unsubscribeLoaded = appOpenAd.addAdEventListener(
        googleMobileAds.AdEventType.LOADED,
        () => {
          if (!canPassRuntimeGate(gateRef.current) || adRef.current !== appOpenAd) {
            cleanupAd();
            return;
          }

          try {
            isShowingRef.current = true;
            void appOpenAd.show().catch((error) => {
              console.warn("[AdMob:app_open_show_failed]", error);
              isShowingRef.current = false;
              cleanupAd();
            });
          } catch (error) {
            console.warn("[AdMob:app_open_show_exception]", error);
            isShowingRef.current = false;
            cleanupAd();
          }
        }
      );

      const unsubscribeOpened = appOpenAd.addAdEventListener(
        googleMobileAds.AdEventType.OPENED,
        () => {
          isShowingRef.current = true;
          void markShown().catch((error) => {
            console.warn("[AdMob:app_open_frequency_save_failed]", error);
          });
        }
      );

      const unsubscribeClosed = appOpenAd.addAdEventListener(
        googleMobileAds.AdEventType.CLOSED,
        () => {
          isShowingRef.current = false;
          cleanupAd();
        }
      );

      const unsubscribeError = appOpenAd.addAdEventListener(
        googleMobileAds.AdEventType.ERROR,
        (error) => {
          console.warn("[AdMob:app_open_load_failed]", error);
          isShowingRef.current = false;
          cleanupAd();
        }
      );

      cleanupAdListenersRef.current = () => {
        unsubscribeLoaded();
        unsubscribeOpened();
        unsubscribeClosed();
        unsubscribeError();
      };

      appOpenAd.load();
    } catch (error) {
      console.warn("[AdMob:app_open_load_exception]", error);
      isShowingRef.current = false;
      cleanupAd();
    }
  }, [canPassFrequencyGate, cleanupAd, markShown]);

  const scheduleAttempt = useCallback(
    (delayMs: number) => {
      clearPendingAttempt();
      showTimerRef.current = setTimeout(() => {
        interactionTaskRef.current = InteractionManager.runAfterInteractions(() => {
          interactionTaskRef.current = null;
          void attemptShow();
        });
      }, delayMs);
    },
    [attemptShow, clearPendingAttempt]
  );

  useEffect(() => {
    scheduleAttempt(STARTUP_SHOW_DELAY_MS);
    return () => {
      clearPendingAttempt();
    };
  }, [clearPendingAttempt, scheduleAttempt]);

  useEffect(() => {
    const subscription = AppState.addEventListener("change", (nextState) => {
      const previousState = appStateRef.current;
      appStateRef.current = nextState;

      if (
        (previousState === "background" || previousState === "inactive") &&
        nextState === "active"
      ) {
        scheduleAttempt(RESUME_SHOW_DELAY_MS);
      }
    });

    return () => {
      subscription.remove();
    };
  }, [scheduleAttempt]);

  useEffect(
    () => () => {
      clearPendingAttempt();
      cleanupAd();
    },
    [cleanupAd, clearPendingAttempt]
  );
};

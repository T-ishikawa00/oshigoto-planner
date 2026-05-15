import { useEffect, useState } from "react";

import { initializeAdMob } from "@/lib/services/admob-client";

type AdMobStatus = "idle" | "ready" | "disabled" | "error";

type UseAdMobInitializationOptions = {
  enabled?: boolean;
};

export const useAdMobInitialization = ({ enabled = true }: UseAdMobInitializationOptions = {}) => {
  const [status, setStatus] = useState<AdMobStatus>("idle");

  useEffect(() => {
    if (!enabled) {
      setStatus("idle");
      return;
    }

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
  }, [enabled]);

  return status;
};

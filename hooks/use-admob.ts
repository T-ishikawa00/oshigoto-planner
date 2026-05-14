import { useEffect, useState } from "react";

import { initializeAdMob } from "@/lib/services/admob-client";

type AdMobStatus = "idle" | "ready" | "disabled" | "error";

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


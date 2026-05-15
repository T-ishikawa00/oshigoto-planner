import {
  createContext,
  type PropsWithChildren,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState
} from "react";

import {
  getTrackingPermissionsAsync,
  isAvailable as isTrackingTransparencyAvailable,
  PermissionStatus,
  requestTrackingPermissionsAsync,
  type PermissionResponse
} from "expo-tracking-transparency";

export type TrackingTransparencyStatus =
  | "checking"
  | "requesting"
  | "authorized"
  | "denied"
  | "restricted"
  | "unavailable";

type ResolvedTrackingTransparencyState = {
  status: Exclude<TrackingTransparencyStatus, "checking" | "requesting">;
  permission: PermissionResponse | null;
  error: Error | null;
};

type TrackingTransparencyContextValue = {
  status: TrackingTransparencyStatus;
  permission: PermissionResponse | null;
  error: Error | null;
  hasResolved: boolean;
  canLoadAds: boolean;
  requestIfNeeded: () => Promise<ResolvedTrackingTransparencyState>;
};

const defaultResolvedState: ResolvedTrackingTransparencyState = {
  status: "unavailable",
  permission: null,
  error: null
};

const defaultContextValue: TrackingTransparencyContextValue = {
  status: "checking",
  permission: null,
  error: null,
  hasResolved: false,
  canLoadAds: false,
  requestIfNeeded: () => Promise.resolve(defaultResolvedState)
};

const TrackingTransparencyContext =
  createContext<TrackingTransparencyContextValue>(defaultContextValue);

let cachedResolvedState: ResolvedTrackingTransparencyState | null = null;
let requestPromise: Promise<ResolvedTrackingTransparencyState> | null = null;

const toError = (error: unknown): Error =>
  error instanceof Error ? error : new Error("Tracking transparency request failed.");

const toResolvedStatus = (
  permission: PermissionResponse
): ResolvedTrackingTransparencyState["status"] => {
  if (permission.status === PermissionStatus.GRANTED) {
    return "authorized";
  }

  return "denied";
};

const shouldRequestPermission = (permission: PermissionResponse): boolean =>
  permission.status === PermissionStatus.UNDETERMINED && permission.canAskAgain;

const resolveTrackingTransparency = async (
  onRequesting?: () => void
): Promise<ResolvedTrackingTransparencyState> => {
  if (cachedResolvedState) {
    return cachedResolvedState;
  }

  if (requestPromise) {
    return requestPromise;
  }

  requestPromise = (async () => {
    try {
      if (!isTrackingTransparencyAvailable()) {
        cachedResolvedState = {
          status: "unavailable",
          permission: null,
          error: null
        };
        return cachedResolvedState;
      }

      const currentPermission = await getTrackingPermissionsAsync();
      const resolvedPermission = shouldRequestPermission(currentPermission)
        ? await (async () => {
            onRequesting?.();
            return requestTrackingPermissionsAsync();
          })()
        : currentPermission;

      cachedResolvedState = {
        status: toResolvedStatus(resolvedPermission),
        permission: resolvedPermission,
        error: null
      };
      return cachedResolvedState;
    } catch (caughtError) {
      const error = toError(caughtError);
      console.warn("[ATT:request_unavailable]", error);
      cachedResolvedState = {
        status: "unavailable",
        permission: null,
        error
      };
      return cachedResolvedState;
    } finally {
      requestPromise = null;
    }
  })();

  return requestPromise;
};

export const TrackingTransparencyProvider = ({ children }: PropsWithChildren) => {
  const [status, setStatus] = useState<TrackingTransparencyStatus>(
    cachedResolvedState?.status ?? "checking"
  );
  const [permission, setPermission] = useState<PermissionResponse | null>(
    cachedResolvedState?.permission ?? null
  );
  const [error, setError] = useState<Error | null>(cachedResolvedState?.error ?? null);

  const requestIfNeeded = useCallback(async () => {
    if (!cachedResolvedState) {
      setStatus("checking");
    }

    const result = await resolveTrackingTransparency(() => {
      setStatus("requesting");
    });
    setStatus(result.status);
    setPermission(result.permission);
    setError(result.error);
    return result;
  }, []);

  useEffect(() => {
    let isActive = true;

    void requestIfNeeded().then((result) => {
      if (!isActive) {
        return;
      }
      setStatus(result.status);
      setPermission(result.permission);
      setError(result.error);
    });

    return () => {
      isActive = false;
    };
  }, [requestIfNeeded]);

  const value = useMemo<TrackingTransparencyContextValue>(() => {
    const hasResolved = status !== "checking" && status !== "requesting";

    return {
      status,
      permission,
      error,
      hasResolved,
      canLoadAds: hasResolved && status !== "unavailable",
      requestIfNeeded
    };
  }, [error, permission, requestIfNeeded, status]);

  return (
    <TrackingTransparencyContext.Provider value={value}>
      {children}
    </TrackingTransparencyContext.Provider>
  );
};

export const useTrackingTransparency = () => useContext(TrackingTransparencyContext);

import Constants from "expo-constants";
import { Platform } from "react-native";
import type {
  CustomerInfo,
  CustomerInfoUpdateListener,
  PurchasesEntitlementInfo,
  PurchasesOffering,
  PurchasesOfferings,
  PurchasesPackage
} from "react-native-purchases";

import {
  IAP_PRODUCT_IDS,
  REVENUECAT_ENTITLEMENTS,
  REVENUECAT_OFFERINGS,
  REVENUECAT_PACKAGES,
  type RevenueCatPackageId
} from "@/lib/constants/iap-products";
import { ENABLE_REVENUECAT } from "@/lib/constants/release-mode";
import type {
  PlanCustomerSnapshot,
  PlanEntitlementPeriodType,
  PlanEntitlementSnapshot,
  PlanEntitlementStore,
  PlanOfferingSnapshot,
  PlanOfferingsSnapshot,
  PlanPackageSnapshot
} from "@/types/plan";

declare const process: {
  env?: {
    EXPO_PUBLIC_REVENUECAT_IOS_API_KEY?: string;
  };
};

type RevenueCatInitializationReason =
  | "configured"
  | "already_configured"
  | "disabled"
  | "expo_go"
  | "missing_ios_api_key"
  | "unsupported_platform";

export type RevenueCatInitializationResult = {
  isInitialized: boolean;
  isConfigured: boolean;
  reason: RevenueCatInitializationReason;
};

export type RevenueCatPurchaseInput = {
  packageIdentifier: RevenueCatPackageId;
  offeringIdentifier?: string;
};

export type RevenueCatCustomerInfoSnapshotListener = (
  customerSnapshot: PlanCustomerSnapshot
) => void;

export type RevenueCatCustomerInfoListenerHandle = {
  remove: () => boolean;
};

export class RevenueCatNotConfiguredError extends Error {
  code = "revenuecat_not_configured" as const;

  constructor(operation: string) {
    super(`RevenueCat is not configured for ${operation}.`);
    this.name = "RevenueCatNotConfiguredError";
  }
}

export class RevenueCatPackageUnavailableError extends Error {
  code = "revenuecat_package_unavailable" as const;

  constructor(packageIdentifier: RevenueCatPackageId) {
    super(`RevenueCat package is unavailable: ${packageIdentifier}.`);
    this.name = "RevenueCatPackageUnavailableError";
  }
}

let hasConfiguredPurchases = false;
let loadedPurchases: (typeof import("react-native-purchases"))["default"] | null = null;
let purchasesModulePromise: Promise<typeof import("react-native-purchases")> | null = null;

const getNow = () => new Date().toISOString();

const getProcessRevenueCatIosApiKey = (): string =>
  (typeof process !== "undefined"
    ? process.env?.EXPO_PUBLIC_REVENUECAT_IOS_API_KEY
    : undefined
  )?.trim() ?? "";

const getRuntimeRevenueCatIosApiKey = (): string => {
  const maybeApiKey = Constants.expoConfig?.extra?.revenueCatIosApiKey;
  return typeof maybeApiKey === "string" ? maybeApiKey.trim() : "";
};

const toErrorMessage = (error: unknown): string =>
  error instanceof Error ? error.message : "Unknown RevenueCat error.";

const logRevenueCatIssue = (
  code: string,
  message: string,
  details: Record<string, unknown> = {}
) => {
  console.error(`[RevenueCat:${code}] ${message}`, {
    enableRevenueCat: ENABLE_REVENUECAT,
    platform: Platform.OS,
    appOwnership: Constants.appOwnership ?? "unknown",
    executionEnvironment: Constants.executionEnvironment ?? "unknown",
    hasRuntimeIosApiKey: Boolean(getRuntimeRevenueCatIosApiKey()),
    hasProcessIosApiKey: Boolean(getProcessRevenueCatIosApiKey()),
    ...details
  });
};

const isExpoGo = (): boolean =>
  Constants.appOwnership === "expo" || Constants.executionEnvironment === "storeClient";

const canLoadRevenueCatSdk = (): boolean =>
  ENABLE_REVENUECAT && Platform.OS === "ios" && !isExpoGo();

const loadPurchases = async (): Promise<
  (typeof import("react-native-purchases"))["default"] | null
> => {
  if (!canLoadRevenueCatSdk()) {
    return null;
  }

  purchasesModulePromise ??= import("react-native-purchases");
  const purchasesModule = await purchasesModulePromise;
  loadedPurchases = purchasesModule.default;
  return loadedPurchases;
};

const getRevenueCatIosApiKey = (): string => {
  const runtimeApiKey = getRuntimeRevenueCatIosApiKey();
  if (runtimeApiKey) {
    return runtimeApiKey;
  }
  return getProcessRevenueCatIosApiKey();
};

const toPlanPeriodType = (periodType?: string): PlanEntitlementPeriodType => {
  switch (periodType) {
    case "NORMAL":
      return "normal";
    case "INTRO":
      return "intro";
    case "TRIAL":
      return "trial";
    default:
      return "unknown";
  }
};

const toPlanStore = (store?: string): PlanEntitlementStore => {
  switch (store) {
    case "APP_STORE":
    case "MAC_APP_STORE":
      return "app_store";
    case "PLAY_STORE":
      return "play_store";
    case "STRIPE":
      return "stripe";
    case "PROMOTIONAL":
      return "promotional";
    default:
      return "unknown";
  }
};

const toEntitlementSnapshot = (
  entitlement: PurchasesEntitlementInfo | undefined,
  id: PlanEntitlementSnapshot["id"]
): PlanEntitlementSnapshot => ({
  id,
  isActive: entitlement?.isActive === true,
  periodType: toPlanPeriodType(entitlement?.periodType),
  expirationDate: entitlement?.expirationDate ?? null,
  willRenew: entitlement?.willRenew ?? null,
  billingIssueDetectedAt: entitlement?.billingIssueDetectedAt ?? null,
  store: toPlanStore(entitlement?.store),
  productIdentifier: entitlement?.productIdentifier
});

export const createFreeCustomerSnapshot = (
  options: { isStale?: boolean; lastSyncedAt?: string | null } = {}
): PlanCustomerSnapshot => ({
  premiumEntitlement: {
    id: REVENUECAT_ENTITLEMENTS.premium,
    isActive: false
  },
  proEntitlement: {
    id: REVENUECAT_ENTITLEMENTS.pro,
    isActive: false
  },
  lastSyncedAt: options.lastSyncedAt ?? getNow(),
  isStale: options.isStale ?? false,
  isSandbox: __DEV__
});

export const toPlanCustomerSnapshot = (customerInfo: CustomerInfo): PlanCustomerSnapshot => {
  const premiumEntitlement =
    customerInfo.entitlements.all[REVENUECAT_ENTITLEMENTS.premium] ??
    customerInfo.entitlements.active[REVENUECAT_ENTITLEMENTS.premium];
  const proEntitlement =
    customerInfo.entitlements.all[REVENUECAT_ENTITLEMENTS.pro] ??
    customerInfo.entitlements.active[REVENUECAT_ENTITLEMENTS.pro];

  return {
    premiumEntitlement: toEntitlementSnapshot(
      premiumEntitlement,
      REVENUECAT_ENTITLEMENTS.premium
    ),
    proEntitlement: toEntitlementSnapshot(proEntitlement, REVENUECAT_ENTITLEMENTS.pro),
    lastSyncedAt: customerInfo.requestDate ?? getNow(),
    isStale: false,
    isSandbox: premiumEntitlement?.isSandbox ?? proEntitlement?.isSandbox ?? __DEV__
  };
};

const toPlanPackageIdentifier = (sdkPackage: PurchasesPackage): RevenueCatPackageId | null => {
  if (sdkPackage.identifier === REVENUECAT_PACKAGES.monthly) {
    return REVENUECAT_PACKAGES.monthly;
  }
  if (sdkPackage.identifier === REVENUECAT_PACKAGES.annual) {
    return REVENUECAT_PACKAGES.annual;
  }
  if (sdkPackage.identifier === REVENUECAT_PACKAGES.lifetime) {
    return REVENUECAT_PACKAGES.lifetime;
  }
  if (sdkPackage.packageType === "MONTHLY") {
    return REVENUECAT_PACKAGES.monthly;
  }
  if (sdkPackage.packageType === "ANNUAL") {
    return REVENUECAT_PACKAGES.annual;
  }
  if (sdkPackage.packageType === "LIFETIME") {
    return REVENUECAT_PACKAGES.lifetime;
  }
  if (sdkPackage.product.identifier === IAP_PRODUCT_IDS.premiumMonthly) {
    return REVENUECAT_PACKAGES.monthly;
  }
  if (sdkPackage.product.identifier === IAP_PRODUCT_IDS.premiumAnnual) {
    return REVENUECAT_PACKAGES.annual;
  }
  if (sdkPackage.product.identifier === IAP_PRODUCT_IDS.proLifetime) {
    return REVENUECAT_PACKAGES.lifetime;
  }
  return null;
};

const getConfiguredPurchases = async (
  operation: string
): Promise<(typeof import("react-native-purchases"))["default"]> => {
  const initialization = await initializeRevenueCat();
  if (!initialization.isConfigured) {
    throw new RevenueCatNotConfiguredError(`${operation}:${initialization.reason}`);
  }

  const purchases = await loadPurchases();
  if (!purchases) {
    throw new RevenueCatNotConfiguredError(operation);
  }

  return purchases;
};

const getPurchaseOffering = (
  offerings: PurchasesOfferings,
  input: RevenueCatPurchaseInput
): PurchasesOffering | null => {
  if (input.offeringIdentifier) {
    return offerings.all[input.offeringIdentifier] ?? null;
  }

  return offerings.current ?? offerings.all[REVENUECAT_OFFERINGS.default] ?? null;
};

const findPurchasePackage = (
  offerings: PurchasesOfferings,
  input: RevenueCatPurchaseInput
): PurchasesPackage | null => {
  const offering = getPurchaseOffering(offerings, input);
  if (!offering) {
    return null;
  }

  return (
    offering.availablePackages.find(
      (sdkPackage) => toPlanPackageIdentifier(sdkPackage) === input.packageIdentifier
    ) ?? null
  );
};

const toPlanPackageSnapshot = (sdkPackage: PurchasesPackage): PlanPackageSnapshot | null => {
  const identifier = toPlanPackageIdentifier(sdkPackage);
  if (!identifier) {
    return null;
  }

  return {
    identifier,
    productIdentifier: sdkPackage.product.identifier,
    title: sdkPackage.product.title,
    description: sdkPackage.product.description,
    priceLabel: sdkPackage.product.priceString
  };
};

const toPlanOfferingSnapshot = (
  offering: PurchasesOffering | null | undefined
): PlanOfferingSnapshot | null => {
  if (!offering || offering.identifier !== REVENUECAT_OFFERINGS.default) {
    return null;
  }

  return {
    identifier: REVENUECAT_OFFERINGS.default,
    packages: offering.availablePackages
      .map((sdkPackage) => toPlanPackageSnapshot(sdkPackage))
      .filter((sdkPackage): sdkPackage is PlanPackageSnapshot => sdkPackage !== null)
  };
};

export const toPlanOfferingsSnapshot = (
  offerings: PurchasesOfferings
): PlanOfferingsSnapshot => ({
  current: toPlanOfferingSnapshot(offerings.current),
  all: Object.values(offerings.all)
    .map((offering) => toPlanOfferingSnapshot(offering))
    .filter((offering): offering is PlanOfferingSnapshot => offering !== null),
  lastFetchedAt: getNow()
});

const toOfferingDiagnostics = (offerings: PurchasesOfferings): Record<string, unknown> => ({
  currentOfferingIdentifier: offerings.current?.identifier ?? null,
  offeringIdentifiers: Object.keys(offerings.all),
  availablePackages: Object.values(offerings.all).flatMap((offering) =>
    offering.availablePackages.map((sdkPackage) => ({
      offeringIdentifier: offering.identifier,
      packageIdentifier: sdkPackage.identifier,
      productIdentifier: sdkPackage.product.identifier,
      packageType: sdkPackage.packageType
    }))
  )
});

export const initializeRevenueCat = async (): Promise<RevenueCatInitializationResult> => {
  if (!ENABLE_REVENUECAT) {
    logRevenueCatIssue(
      "disabled",
      "RevenueCat is disabled. App Store archive builds must keep EXPO_PUBLIC_ENABLE_REVENUECAT=true."
    );
    return {
      isInitialized: true,
      isConfigured: false,
      reason: "disabled"
    };
  }

  if (Platform.OS !== "ios") {
    return {
      isInitialized: true,
      isConfigured: false,
      reason: "unsupported_platform"
    };
  }

  if (isExpoGo()) {
    return {
      isInitialized: true,
      isConfigured: false,
      reason: "expo_go"
    };
  }

  const purchases = await loadPurchases();
  if (!purchases) {
    return {
      isInitialized: true,
      isConfigured: false,
      reason: "disabled"
    };
  }

  if (hasConfiguredPurchases || (await purchases.isConfigured())) {
    hasConfiguredPurchases = true;
    return {
      isInitialized: true,
      isConfigured: true,
      reason: "already_configured"
    };
  }

  const iosApiKey = getRevenueCatIosApiKey();
  if (!iosApiKey) {
    logRevenueCatIssue(
      "missing_ios_api_key",
      "EXPO_PUBLIC_REVENUECAT_IOS_API_KEY is missing, so App Store products cannot be loaded."
    );
    return {
      isInitialized: true,
      isConfigured: false,
      reason: "missing_ios_api_key"
    };
  }

  if (__DEV__) {
    await purchases.setLogLevel(purchases.LOG_LEVEL.DEBUG);
  }
  purchases.configure({ apiKey: iosApiKey });
  hasConfiguredPurchases = true;

  return {
    isInitialized: true,
    isConfigured: true,
    reason: "configured"
  };
};

export const fetchCustomerInfo = async (): Promise<PlanCustomerSnapshot> => {
  const initialization = await initializeRevenueCat();
  if (!initialization.isConfigured) {
    return createFreeCustomerSnapshot({ isStale: true });
  }

  const purchases = await loadPurchases();
  if (!purchases) {
    return createFreeCustomerSnapshot({ isStale: true });
  }

  return toPlanCustomerSnapshot(await purchases.getCustomerInfo());
};

export const fetchOfferings = async (): Promise<PlanOfferingsSnapshot> => {
  const initialization = await initializeRevenueCat();
  if (!initialization.isConfigured) {
    return {
      current: null,
      all: [],
      lastFetchedAt: getNow()
    };
  }

  const purchases = await loadPurchases();
  if (!purchases) {
    return {
      current: null,
      all: [],
      lastFetchedAt: getNow()
    };
  }

  try {
    const sdkOfferings = await purchases.getOfferings();
    const offeringsSnapshot = toPlanOfferingsSnapshot(sdkOfferings);

    if (!offeringsSnapshot.current || offeringsSnapshot.current.packages.length === 0) {
      logRevenueCatIssue(
        "offerings_empty",
        "RevenueCat returned no packages for the configured offering.",
        toOfferingDiagnostics(sdkOfferings)
      );
    }

    return offeringsSnapshot;
  } catch (caughtError) {
    logRevenueCatIssue("offerings_fetch_failed", "RevenueCat getOfferings failed.", {
      errorMessage: toErrorMessage(caughtError)
    });
    throw caughtError;
  }
};

export const addCustomerInfoUpdateListener = (
  listener: RevenueCatCustomerInfoSnapshotListener
): RevenueCatCustomerInfoListenerHandle => {
  if (!ENABLE_REVENUECAT || !loadedPurchases) {
    return {
      remove: () => false
    };
  }

  const sdkListener: CustomerInfoUpdateListener = (customerInfo) => {
    listener(toPlanCustomerSnapshot(customerInfo));
  };
  loadedPurchases.addCustomerInfoUpdateListener(sdkListener);
  return {
    remove: () => loadedPurchases?.removeCustomerInfoUpdateListener(sdkListener) ?? false
  };
};

export const purchasePackage = async (
  input: RevenueCatPurchaseInput
): Promise<PlanCustomerSnapshot> => {
  const purchases = await getConfiguredPurchases("purchasePackage");
  const sdkOfferings = await purchases.getOfferings();
  const sdkPackage = findPurchasePackage(sdkOfferings, input);

  if (!sdkPackage) {
    logRevenueCatIssue("package_unavailable", "Requested RevenueCat package is unavailable.", {
      requestedPackageIdentifier: input.packageIdentifier,
      requestedOfferingIdentifier: input.offeringIdentifier ?? null,
      ...toOfferingDiagnostics(sdkOfferings)
    });
    throw new RevenueCatPackageUnavailableError(input.packageIdentifier);
  }

  const purchaseResult = await purchases.purchasePackage(sdkPackage);
  return toPlanCustomerSnapshot(purchaseResult.customerInfo);
};

export const restorePurchases = async (): Promise<PlanCustomerSnapshot> => {
  const purchases = await getConfiguredPurchases("restorePurchases");
  return toPlanCustomerSnapshot(await purchases.restorePurchases());
};

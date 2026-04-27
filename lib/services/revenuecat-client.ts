import Constants from "expo-constants";
import { Platform } from "react-native";
import Purchases, {
  type CustomerInfo,
  type CustomerInfoUpdateListener,
  type PurchasesEntitlementInfo,
  type PurchasesOffering,
  type PurchasesOfferings,
  type PurchasesPackage
} from "react-native-purchases";

import {
  REVENUECAT_ENTITLEMENTS,
  REVENUECAT_OFFERINGS,
  REVENUECAT_PACKAGES,
  type RevenueCatPackageId
} from "@/lib/constants/iap-products";
import type {
  PlanCustomerSnapshot,
  PlanEntitlementPeriodType,
  PlanEntitlementSnapshot,
  PlanEntitlementStore,
  PlanOfferingSnapshot,
  PlanOfferingsSnapshot,
  PlanPackageSnapshot
} from "@/types/plan";

type RevenueCatInitializationReason =
  | "configured"
  | "already_configured"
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

let hasConfiguredPurchases = false;

const getNow = () => new Date().toISOString();

const getRevenueCatIosApiKey = (): string => {
  const maybeApiKey = Constants.expoConfig?.extra?.revenueCatIosApiKey;
  return typeof maybeApiKey === "string" ? maybeApiKey.trim() : "";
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
  if (sdkPackage.identifier === REVENUECAT_PACKAGES.lifetime) {
    return REVENUECAT_PACKAGES.lifetime;
  }
  if (sdkPackage.packageType === Purchases.PACKAGE_TYPE.MONTHLY) {
    return REVENUECAT_PACKAGES.monthly;
  }
  if (sdkPackage.packageType === Purchases.PACKAGE_TYPE.LIFETIME) {
    return REVENUECAT_PACKAGES.lifetime;
  }
  return null;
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

export const initializeRevenueCat = async (): Promise<RevenueCatInitializationResult> => {
  if (hasConfiguredPurchases || (await Purchases.isConfigured())) {
    hasConfiguredPurchases = true;
    return {
      isInitialized: true,
      isConfigured: true,
      reason: "already_configured"
    };
  }

  if (Platform.OS !== "ios") {
    return {
      isInitialized: true,
      isConfigured: false,
      reason: "unsupported_platform"
    };
  }

  const iosApiKey = getRevenueCatIosApiKey();
  if (!iosApiKey) {
    return {
      isInitialized: true,
      isConfigured: false,
      reason: "missing_ios_api_key"
    };
  }

  if (__DEV__) {
    await Purchases.setLogLevel(Purchases.LOG_LEVEL.DEBUG);
  }
  Purchases.configure({ apiKey: iosApiKey });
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

  return toPlanCustomerSnapshot(await Purchases.getCustomerInfo());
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

  return toPlanOfferingsSnapshot(await Purchases.getOfferings());
};

export const addCustomerInfoUpdateListener = (
  listener: RevenueCatCustomerInfoSnapshotListener
): RevenueCatCustomerInfoListenerHandle => {
  const sdkListener: CustomerInfoUpdateListener = (customerInfo) => {
    listener(toPlanCustomerSnapshot(customerInfo));
  };
  Purchases.addCustomerInfoUpdateListener(sdkListener);
  return {
    remove: () => Purchases.removeCustomerInfoUpdateListener(sdkListener)
  };
};

export const purchasePackage = async (
  _input: RevenueCatPurchaseInput
): Promise<PlanCustomerSnapshot> => {
  throw new RevenueCatNotConfiguredError("purchasePackage");
};

export const restorePurchases = async (): Promise<PlanCustomerSnapshot> => {
  throw new RevenueCatNotConfiguredError("restorePurchases");
};

import type { PlanState } from "@/types/domain";
import type {
  RevenueCatEntitlementId,
  RevenueCatOfferingId,
  RevenueCatPackageId
} from "@/lib/constants/iap-products";

export type EffectivePlan = "free" | "pro" | "premium";

export type PlanSyncStatus = "idle" | "loading" | "ready" | "error";

export type PlanEntitlementPeriodType = "normal" | "intro" | "trial" | "unknown";

export type PlanEntitlementStore =
  | "app_store"
  | "play_store"
  | "stripe"
  | "promotional"
  | "unknown";

export type PlanEntitlementSnapshot = {
  id: RevenueCatEntitlementId;
  isActive: boolean;
  periodType?: PlanEntitlementPeriodType;
  expirationDate?: string | null;
  willRenew?: boolean | null;
  billingIssueDetectedAt?: string | null;
  store?: PlanEntitlementStore;
  productIdentifier?: string;
};

export type PlanCustomerSnapshot = {
  premiumEntitlement?: PlanEntitlementSnapshot | null;
  proEntitlement?: PlanEntitlementSnapshot | null;
  lastSyncedAt?: string | null;
  isStale: boolean;
  isSandbox?: boolean;
};

export type PlanPackageSnapshot = {
  identifier: RevenueCatPackageId;
  productIdentifier?: string;
  title?: string;
  description?: string;
  priceLabel?: string | null;
};

export type PlanOfferingSnapshot = {
  identifier: RevenueCatOfferingId;
  packages: PlanPackageSnapshot[];
};

export type PlanOfferingsSnapshot = {
  current: PlanOfferingSnapshot | null;
  all: PlanOfferingSnapshot[];
  lastFetchedAt?: string | null;
};

export type PlanFeature = {
  name: string;
  free: string;
  pro: string;
  premium: string;
};

export type PlanRow = {
  key: EffectivePlan;
  title: string;
  subtitle: string;
};

export type PlanSnapshot = PlanState & {
  effectivePlan: EffectivePlan;
};

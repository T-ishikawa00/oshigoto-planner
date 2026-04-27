export const IAP_PRODUCT_IDS = {
  premiumMonthly: "com.oshikatsu.manager.premium.monthly",
  proLifetime: "com.oshikatsu.manager.pro.lifetime"
} as const;

export const REVENUECAT_ENTITLEMENTS = {
  premium: "premium",
  pro: "pro"
} as const;

export const REVENUECAT_OFFERINGS = {
  default: "default"
} as const;

export const REVENUECAT_PACKAGES = {
  monthly: "monthly",
  lifetime: "lifetime"
} as const;

export const PLAN_PRICE_PLACEHOLDERS = {
  premiumMonthly: "月額300円（仮）",
  proLifetime: "買い切り2000円（仮）"
} as const;

export type IapProductId = (typeof IAP_PRODUCT_IDS)[keyof typeof IAP_PRODUCT_IDS];
export type RevenueCatEntitlementId =
  (typeof REVENUECAT_ENTITLEMENTS)[keyof typeof REVENUECAT_ENTITLEMENTS];
export type RevenueCatOfferingId =
  (typeof REVENUECAT_OFFERINGS)[keyof typeof REVENUECAT_OFFERINGS];
export type RevenueCatPackageId =
  (typeof REVENUECAT_PACKAGES)[keyof typeof REVENUECAT_PACKAGES];

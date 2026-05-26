export const IAP_PRODUCT_IDS = {
  premiumMonthly: "com.oshikatsu.manager.premium.monthly",
  premiumAnnual: "com.oshikatsu.manager.premium.annual",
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
  annual: "annual",
  lifetime: "lifetime"
} as const;

export const PLAN_PRICE_PLACEHOLDERS = {
  premiumMonthly: "300円/月",
  premiumAnnual: "3,000円/年",
  proLifetime: "既存Pro購入者用"
} as const;

export type IapProductId = (typeof IAP_PRODUCT_IDS)[keyof typeof IAP_PRODUCT_IDS];
export type RevenueCatEntitlementId =
  (typeof REVENUECAT_ENTITLEMENTS)[keyof typeof REVENUECAT_ENTITLEMENTS];
export type RevenueCatOfferingId =
  (typeof REVENUECAT_OFFERINGS)[keyof typeof REVENUECAT_OFFERINGS];
export type RevenueCatPackageId =
  (typeof REVENUECAT_PACKAGES)[keyof typeof REVENUECAT_PACKAGES];

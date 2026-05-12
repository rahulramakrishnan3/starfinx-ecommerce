export type DiscountType = 'percentage' | 'fixed';

export interface Coupon {
  code: string;
  description: string;
  type: DiscountType;
  value: number;
  expiresAt: string;
  minCartValue: number;
  eligibleProductIds?: string[];
  eligibleCategories?: string[];
  maxDiscount?: number;
  active: boolean;
}

export interface CouponValidationResult {
  valid: boolean;
  message: string;
  coupon: Coupon | null;
}

import { Coupon } from '../models/coupon.model';
import { CartItem } from '../models/cart.model';

export const MIN_QUANTITY = 1;

export function roundCurrency(value: number): number {
  return Math.round((value + Number.EPSILON) * 100) / 100;
}

export function clampQuantity(value: number, stock = Number.MAX_SAFE_INTEGER): number {
  const normalized = Number.isFinite(value) ? Math.trunc(value) : MIN_QUANTITY;
  return Math.max(MIN_QUANTITY, Math.min(normalized, Math.max(MIN_QUANTITY, stock)));
}

export function getEligibleSubtotal(coupon: Coupon | null, items: CartItem[]): number {
  if (!coupon) {
    return 0;
  }

  const hasProductScope = !!coupon.eligibleProductIds?.length;
  const hasCategoryScope = !!coupon.eligibleCategories?.length;

  const eligibleItems = items.filter(({ product }) => {
    const productMatches = hasProductScope ? coupon.eligibleProductIds?.includes(product.id) : true;
    const categoryMatches = hasCategoryScope ? coupon.eligibleCategories?.includes(product.category) : true;
    return productMatches && categoryMatches;
  });

  return roundCurrency(eligibleItems.reduce((total, item) => total + item.product.price * item.quantity, 0));
}

export function calculateDiscount(coupon: Coupon | null, items: CartItem[], subtotal?: number): number {
  if (!coupon) {
    return 0;
  }

  const cartSubtotal =
    subtotal ?? roundCurrency(items.reduce((total, item) => total + item.product.price * item.quantity, 0));
  if (cartSubtotal < coupon.minCartValue || new Date(coupon.expiresAt).getTime() < Date.now()) {
    return 0;
  }

  const eligibleSubtotal = getEligibleSubtotal(coupon, items);
  if (eligibleSubtotal <= 0) {
    return 0;
  }

  const rawDiscount = coupon.type === 'percentage' ? eligibleSubtotal * (coupon.value / 100) : coupon.value;
  const cappedDiscount = coupon.maxDiscount ? Math.min(rawDiscount, coupon.maxDiscount) : rawDiscount;
  return roundCurrency(Math.min(cappedDiscount, eligibleSubtotal));
}

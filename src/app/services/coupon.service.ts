import { Injectable } from '@angular/core';
import { Observable, delay, of } from 'rxjs';
import { CartItem } from '../models/cart.model';
import { Coupon, CouponValidationResult } from '../models/coupon.model';
import { getEligibleSubtotal } from '../utils/pricing';

@Injectable({
  providedIn: 'root',
})
export class CouponService {
  validateCoupon(code: string, items: CartItem[], subtotal: number): Observable<CouponValidationResult> {
    const normalizedCode = code.trim().toUpperCase();

    if (!/^[A-Z0-9-]{4,20}$/.test(normalizedCode)) {
      return of({ valid: false, message: 'Enter a valid coupon code.', coupon: null });
    }

    const coupon = COUPONS.find((item) => item.code === normalizedCode);
    if (!coupon || !coupon.active) {
      return of({ valid: false, message: 'Coupon code was not found.', coupon: null }).pipe(delay(150));
    }

    if (new Date(coupon.expiresAt).getTime() < Date.now()) {
      return of({ valid: false, message: 'This coupon has expired.', coupon: null }).pipe(delay(150));
    }

    if (subtotal < coupon.minCartValue) {
      return of({
        valid: false,
        message: `Cart value must be at least ${coupon.minCartValue}.`,
        coupon: null,
      }).pipe(delay(150));
    }

    const eligibleSubtotal = getEligibleSubtotal(coupon, items);
    if (eligibleSubtotal <= 0) {
      return of({
        valid: false,
        message: 'This coupon is not eligible for the selected products.',
        coupon: null,
      }).pipe(delay(150));
    }

    return of({ valid: true, message: 'Coupon applied.', coupon }).pipe(delay(150));
  }
}

const COUPONS: Coupon[] = [
  {
    code: 'STAR10',
    description: '10% off on cart value',
    type: 'percentage',
    value: 10,
    maxDiscount: 1500,
    expiresAt: '2027-12-31T23:59:59.000Z',
    minCartValue: 3000,
    active: true,
  },
  {
    code: 'AUDIO15',
    description: '15% off audio products',
    type: 'percentage',
    value: 15,
    maxDiscount: 1200,
    eligibleCategories: ['Audio'],
    expiresAt: '2027-08-31T23:59:59.000Z',
    minCartValue: 5000,
    active: true,
  },
  {
    code: 'WELCOME500',
    description: 'Flat 500 off',
    type: 'fixed',
    value: 500,
    expiresAt: '2027-06-30T23:59:59.000Z',
    minCartValue: 2500,
    active: true,
  },
];

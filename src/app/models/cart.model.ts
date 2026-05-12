import { Coupon } from './coupon.model';
import { Product } from './product.model';

export interface CartItem {
  productId: string;
  product: Product;
  quantity: number;
  addedAt: string;
}

export interface CartState {
  items: CartItem[];
  coupon: Coupon | null;
  updatedAt: string;
}

export interface CartTotals {
  itemCount: number;
  subtotal: number;
  discount: number;
  taxableAmount: number;
  tax: number;
  total: number;
  taxRate: number;
}

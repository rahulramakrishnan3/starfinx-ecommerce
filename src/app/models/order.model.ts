import { CartItem, CartTotals } from './cart.model';
import { User } from './user.model';

export type OrderStatus = 'placed' | 'paid' | 'shipped' | 'cancelled';

export interface ShippingAddress {
  fullName: string;
  email: string;
  addressLine: string;
  city: string;
  state: string;
  postalCode: string;
}

export interface Order {
  id: string;
  customer: User;
  items: CartItem[];
  totals: CartTotals;
  couponCode: string | null;
  shippingAddress: ShippingAddress;
  paymentMethod: string;
  status: OrderStatus;
  createdAt: string;
}

export interface OrderCreatePayload {
  customer: User;
  items: CartItem[];
  totals: CartTotals;
  couponCode: string | null;
  shippingAddress: ShippingAddress;
  paymentMethod: string;
}

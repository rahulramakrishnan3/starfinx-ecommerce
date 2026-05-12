import { Injectable, computed, inject } from '@angular/core';
import { toSignal } from '@angular/core/rxjs-interop';
import { BehaviorSubject } from 'rxjs';
import { environment } from '../../environments/environment';
import { CartItem, CartState, CartTotals } from '../models/cart.model';
import { Coupon } from '../models/coupon.model';
import { Product } from '../models/product.model';
import { calculateDiscount, clampQuantity, roundCurrency } from '../utils/pricing';
import { STORAGE_KEYS } from '../utils/storage-keys';
import { StorageService } from '../services/storage.service';

const EMPTY_CART: CartState = {
  items: [],
  coupon: null,
  updatedAt: new Date(0).toISOString(),
};

@Injectable({
  providedIn: 'root',
})
export class CartStoreService {
  private readonly storage = inject(StorageService);
  private readonly stateSubject = new BehaviorSubject<CartState>(this.storage.getJson<CartState>(STORAGE_KEYS.cart, EMPTY_CART));

  readonly state$ = this.stateSubject.asObservable();
  readonly state = toSignal(this.state$, { initialValue: this.stateSubject.value });
  readonly items = computed(() => this.state().items);
  readonly coupon = computed(() => this.state().coupon);
  readonly itemCount = computed(() => this.items().reduce((count, item) => count + item.quantity, 0));
  readonly subtotal = computed(() => roundCurrency(this.items().reduce((total, item) => total + item.product.price * item.quantity, 0)));
  readonly discount = computed(() => calculateDiscount(this.coupon(), this.items(), this.subtotal()));
  readonly taxableAmount = computed(() => roundCurrency(Math.max(0, this.subtotal() - this.discount())));
  readonly tax = computed(() => roundCurrency(this.taxableAmount() * environment.taxRate));
  readonly total = computed(() => roundCurrency(this.taxableAmount() + this.tax()));
  readonly totals = computed<CartTotals>(() => ({
    itemCount: this.itemCount(),
    subtotal: this.subtotal(),
    discount: this.discount(),
    taxableAmount: this.taxableAmount(),
    tax: this.tax(),
    total: this.total(),
    taxRate: environment.taxRate,
  }));

  addProduct(product: Product, quantity = 1): void {
    if (product.stock <= 0 || product.status !== 'active') {
      return;
    }

    const current = this.stateSubject.value;
    const existingItem = current.items.find((item) => item.productId === product.id);
    const requestedQuantity = clampQuantity(quantity, product.stock);
    const items = existingItem
      ? current.items.map((item) =>
          item.productId === product.id
            ? { ...item, product, quantity: clampQuantity(item.quantity + requestedQuantity, product.stock) }
            : item,
        )
      : [
          ...current.items,
          {
            productId: product.id,
            product,
            quantity: requestedQuantity,
            addedAt: new Date().toISOString(),
          },
        ];

    this.commit({ ...current, items });
  }

  updateQuantity(productId: string, quantity: number): void {
    const current = this.stateSubject.value;
    const items = current.items.map((item) =>
      item.productId === productId
        ? { ...item, quantity: clampQuantity(quantity, item.product.stock) }
        : item,
    );

    this.commit({ ...current, items });
  }

  removeItem(productId: string): void {
    const current = this.stateSubject.value;
    const items = current.items.filter((item) => item.productId !== productId);
    this.commit({ ...current, items, coupon: items.length ? current.coupon : null });
  }

  clear(): void {
    this.commit({ ...EMPTY_CART, updatedAt: new Date().toISOString() });
  }

  applyCoupon(coupon: Coupon): void {
    this.commit({ ...this.stateSubject.value, coupon });
  }

  removeCoupon(): void {
    this.commit({ ...this.stateSubject.value, coupon: null });
  }

  syncProduct(product: Product): void {
    const current = this.stateSubject.value;
    const items = current.items
      .filter((item) => item.productId !== product.id || (product.status === 'active' && product.stock > 0))
      .map((item) =>
        item.productId === product.id
          ? { ...item, product, quantity: clampQuantity(item.quantity, product.stock) }
          : item,
      );

    this.commit({ ...current, items, coupon: items.length ? current.coupon : null });
  }

  private commit(state: CartState): void {
    const nextState = { ...state, updatedAt: new Date().toISOString() };
    this.stateSubject.next(nextState);
    this.storage.setJson(STORAGE_KEYS.cart, nextState);
  }
}

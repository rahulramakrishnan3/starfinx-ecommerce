import { Component, inject, signal } from '@angular/core';
import { FormControl, ReactiveFormsModule, Validators } from '@angular/forms';
import { RouterLink } from '@angular/router';
import { finalize } from 'rxjs';
import { PriceSummaryComponent } from '../../components/price-summary/price-summary.component';
import { QuantityControlComponent } from '../../components/quantity-control/quantity-control.component';
import { ImageFallbackDirective } from '../../directives/image-fallback.directive';
import { MoneyPipe } from '../../pipes/money.pipe';
import { CouponService } from '../../services/coupon.service';
import { CartStoreService } from '../../store/cart-store.service';
import { couponCodeValidator } from '../../utils/validators';

@Component({
  selector: 'app-cart-page',
  standalone: true,
  imports: [ReactiveFormsModule, RouterLink, ImageFallbackDirective, QuantityControlComponent, PriceSummaryComponent, MoneyPipe],
  template: `
    <section class="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8">
      <div class="flex flex-wrap items-end justify-between gap-4">
        <div>
          <p class="text-sm font-semibold uppercase text-teal-700">Cart</p>
          <h1 class="mt-2 text-3xl font-bold text-slate-950">Shopping Cart</h1>
        </div>
        @if (cartStore.items().length) {
          <button
            type="button"
            class="rounded-lg border border-slate-200 px-4 py-2 text-sm font-semibold text-slate-700 hover:bg-slate-100"
            (click)="cartStore.clear()"
          >
            Clear Cart
          </button>
        }
      </div>

      @if (cartStore.items().length) {
        <div class="mt-8 grid gap-6 lg:grid-cols-[1fr_24rem] lg:items-start">
          <div class="space-y-4">
            @for (item of cartStore.items(); track item.productId) {
              <article class="grid gap-4 rounded-lg border border-slate-200 bg-white p-4 shadow-sm sm:grid-cols-[8rem_1fr_auto]">
                <img
                  [src]="item.product.images[0]"
                  [alt]="item.product.name"
                  appImageFallback
                  class="h-32 w-full rounded-lg object-cover sm:h-28"
                />
                <div>
                  <p class="text-xs font-semibold uppercase text-teal-700">{{ item.product.category }}</p>
                  <h2 class="mt-1 text-lg font-semibold text-slate-950">{{ item.product.name }}</h2>
                  <p class="mt-2 text-sm text-slate-600">{{ item.product.price | money }} each</p>
                  <button
                    type="button"
                    class="mt-3 text-sm font-semibold text-red-600 hover:text-red-700"
                    (click)="cartStore.removeItem(item.productId)"
                  >
                    Remove
                  </button>
                </div>
                <div class="flex flex-col items-start justify-between gap-3 sm:items-end">
                  <app-quantity-control
                    [quantity]="item.quantity"
                    [max]="item.product.stock"
                    (quantityChange)="cartStore.updateQuantity(item.productId, $event)"
                  />
                  <p class="text-base font-bold text-slate-950">{{ item.product.price * item.quantity | money }}</p>
                </div>
              </article>
            }
          </div>

          <aside class="space-y-4 lg:sticky lg:top-24">
            <form class="rounded-lg border border-slate-200 bg-white p-5 shadow-sm" (ngSubmit)="applyCoupon()">
              <label class="block">
                <span class="text-sm font-semibold text-slate-950">Coupon Code</span>
                <input
                  type="text"
                  class="mt-2 h-11 w-full rounded-lg border border-slate-200 px-3 text-sm uppercase outline-none focus:border-teal-700 focus:ring-2 focus:ring-teal-100"
                  [formControl]="couponControl"
                  placeholder="STAR10"
                />
              </label>
              <div class="mt-3 flex gap-2">
                <button
                  type="submit"
                  class="h-10 flex-1 rounded-lg bg-teal-700 px-4 text-sm font-semibold text-white hover:bg-teal-800 disabled:bg-slate-300"
                  [disabled]="couponControl.invalid || applyingCoupon()"
                >
                  Apply
                </button>
                @if (cartStore.coupon()) {
                  <button
                    type="button"
                    class="h-10 rounded-lg border border-slate-200 px-4 text-sm font-semibold text-slate-700 hover:bg-slate-100"
                    (click)="removeCoupon()"
                  >
                    Remove
                  </button>
                }
              </div>
              @if (couponMessage()) {
                <p
                  class="mt-3 rounded-lg px-3 py-2 text-sm font-medium"
                  [class.bg-red-50]="couponMessageType() === 'error'"
                  [class.text-red-700]="couponMessageType() === 'error'"
                  [class.bg-emerald-50]="couponMessageType() === 'success'"
                  [class.text-emerald-700]="couponMessageType() === 'success'"
                >
                  {{ couponMessage() }}
                </p>
              }
            </form>

            <app-price-summary [totals]="cartStore.totals()" [couponCode]="cartStore.coupon()?.code ?? null" />
            <a
              routerLink="/checkout"
              class="flex h-11 items-center justify-center rounded-lg bg-slate-950 px-5 text-sm font-semibold text-white hover:bg-slate-800"
            >
              Checkout
            </a>
          </aside>
        </div>
      } @else {
        <div class="mt-8 rounded-lg border border-dashed border-slate-300 bg-white p-10 text-center">
          <h2 class="text-xl font-semibold text-slate-950">Your cart is empty</h2>
          <p class="mt-2 text-sm text-slate-600">Add products to see live subtotal, discount, GST, and total values.</p>
          <a
            routerLink="/"
            class="mt-5 inline-flex h-11 items-center justify-center rounded-lg bg-teal-700 px-5 text-sm font-semibold text-white hover:bg-teal-800"
          >
            Browse Products
          </a>
        </div>
      }
    </section>
  `,
})
export class CartPageComponent {
  readonly cartStore = inject(CartStoreService);
  private readonly couponService = inject(CouponService);
  readonly couponControl = new FormControl('', {
    nonNullable: true,
    validators: [Validators.required, couponCodeValidator()],
  });
  readonly applyingCoupon = signal(false);
  readonly couponMessage = signal<string | null>(null);
  readonly couponMessageType = signal<'success' | 'error'>('success');

  applyCoupon(): void {
    if (this.couponControl.invalid) {
      this.couponControl.markAsTouched();
      return;
    }

    this.applyingCoupon.set(true);
    this.couponService.validateCoupon(this.couponControl.value, this.cartStore.items(), this.cartStore.subtotal()).pipe(
      finalize(() => this.applyingCoupon.set(false)),
    ).subscribe({
      next: (result) => {
        this.couponMessage.set(result.message);
        this.couponMessageType.set(result.valid ? 'success' : 'error');
        if (result.valid && result.coupon) {
          this.cartStore.applyCoupon(result.coupon);
        }
      },
      error: (error: Error) => {
        this.couponMessage.set(error.message);
        this.couponMessageType.set('error');
      },
    });
  }

  removeCoupon(): void {
    this.cartStore.removeCoupon();
    this.couponControl.reset('');
    this.couponMessage.set(null);
  }
}

import { Component, OnInit, inject, signal } from '@angular/core';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { Router, RouterLink } from '@angular/router';
import { PriceSummaryComponent } from '../../components/price-summary/price-summary.component';
import { AutofocusDirective } from '../../directives/autofocus.directive';
import { MoneyPipe } from '../../pipes/money.pipe';
import { OrderCreatePayload, ShippingAddress } from '../../models/order.model';
import { AuthStateService } from '../../store/auth-state.service';
import { CartStoreService } from '../../store/cart-store.service';
import { OrderStateService } from '../../store/order-state.service';

@Component({
  selector: 'app-checkout-page',
  standalone: true,
  imports: [ReactiveFormsModule, RouterLink, PriceSummaryComponent, MoneyPipe, AutofocusDirective],
  template: `
    <section class="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8">
      <div>
        <p class="text-sm font-semibold uppercase text-teal-700">Checkout</p>
        <h1 class="mt-2 text-3xl font-bold text-slate-950">Review and place order</h1>
      </div>

      @if (cartStore.items().length) {
        <div class="mt-8 grid gap-6 lg:grid-cols-[1fr_24rem] lg:items-start">
          <form class="rounded-lg border border-slate-200 bg-white p-5 shadow-sm" [formGroup]="form" (ngSubmit)="placeOrder()">
            <div class="grid gap-4 sm:grid-cols-2">
              <label class="block">
                <span class="text-sm font-semibold text-slate-700">Full Name</span>
                <input
                  appAutofocus
                  type="text"
                  class="mt-2 h-11 w-full rounded-lg border border-slate-200 px-3 text-sm outline-none focus:border-teal-700 focus:ring-2 focus:ring-teal-100"
                  formControlName="fullName"
                />
              </label>
              <label class="block">
                <span class="text-sm font-semibold text-slate-700">Email</span>
                <input
                  type="email"
                  class="mt-2 h-11 w-full rounded-lg border border-slate-200 px-3 text-sm outline-none focus:border-teal-700 focus:ring-2 focus:ring-teal-100"
                  formControlName="email"
                />
              </label>
              <label class="block sm:col-span-2">
                <span class="text-sm font-semibold text-slate-700">Address</span>
                <textarea
                  rows="4"
                  class="mt-2 w-full resize-y rounded-lg border border-slate-200 px-3 py-3 text-sm outline-none focus:border-teal-700 focus:ring-2 focus:ring-teal-100"
                  formControlName="addressLine"
                ></textarea>
              </label>
              <label class="block">
                <span class="text-sm font-semibold text-slate-700">City</span>
                <input
                  type="text"
                  class="mt-2 h-11 w-full rounded-lg border border-slate-200 px-3 text-sm outline-none focus:border-teal-700 focus:ring-2 focus:ring-teal-100"
                  formControlName="city"
                />
              </label>
              <label class="block">
                <span class="text-sm font-semibold text-slate-700">State</span>
                <input
                  type="text"
                  class="mt-2 h-11 w-full rounded-lg border border-slate-200 px-3 text-sm outline-none focus:border-teal-700 focus:ring-2 focus:ring-teal-100"
                  formControlName="state"
                />
              </label>
              <label class="block">
                <span class="text-sm font-semibold text-slate-700">Postal Code</span>
                <input
                  type="text"
                  class="mt-2 h-11 w-full rounded-lg border border-slate-200 px-3 text-sm outline-none focus:border-teal-700 focus:ring-2 focus:ring-teal-100"
                  formControlName="postalCode"
                />
              </label>
              <label class="block">
                <span class="text-sm font-semibold text-slate-700">Payment</span>
                <select
                  class="mt-2 h-11 w-full rounded-lg border border-slate-200 px-3 text-sm outline-none focus:border-teal-700 focus:ring-2 focus:ring-teal-100"
                  formControlName="paymentMethod"
                >
                  <option value="card">Card</option>
                  <option value="upi">UPI</option>
                  <option value="cod">Cash on Delivery</option>
                </select>
              </label>
            </div>

            @if (error()) {
              <p class="mt-4 rounded-lg bg-red-50 px-3 py-2 text-sm font-medium text-red-700">{{ error() }}</p>
            }

            <button
              type="submit"
              class="mt-6 h-11 w-full rounded-lg bg-teal-700 px-5 text-sm font-semibold text-white hover:bg-teal-800 disabled:bg-slate-300"
              [disabled]="form.invalid || orderState.loading()"
            >
              Place Order
            </button>
          </form>

          <aside class="space-y-4 lg:sticky lg:top-24">
            <section class="rounded-lg border border-slate-200 bg-white p-5 shadow-sm">
              <h2 class="text-base font-semibold text-slate-950">Items</h2>
              <div class="mt-4 space-y-3">
                @for (item of cartStore.items(); track item.productId) {
                  <div class="flex items-start justify-between gap-4 text-sm">
                    <div>
                      <p class="font-semibold text-slate-950">{{ item.product.name }}</p>
                      <p class="mt-1 text-slate-500">Qty {{ item.quantity }} x {{ item.product.price | money }}</p>
                    </div>
                    <p class="font-semibold text-slate-950">{{ item.product.price * item.quantity | money }}</p>
                  </div>
                }
              </div>
            </section>
            <app-price-summary [totals]="cartStore.totals()" [couponCode]="cartStore.coupon()?.code ?? null" />
          </aside>
        </div>
      } @else {
        <div class="mt-8 rounded-lg border border-dashed border-slate-300 bg-white p-10 text-center">
          <h2 class="text-xl font-semibold text-slate-950">No items to checkout</h2>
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
export class CheckoutPageComponent implements OnInit {
  private readonly fb = inject(FormBuilder);
  private readonly authState = inject(AuthStateService);
  private readonly router = inject(Router);
  readonly cartStore = inject(CartStoreService);
  readonly orderState = inject(OrderStateService);
  readonly error = signal<string | null>(null);
  readonly form = this.fb.nonNullable.group({
    fullName: ['', [Validators.required, Validators.minLength(2)]],
    email: ['', [Validators.required, Validators.email]],
    addressLine: ['', [Validators.required, Validators.minLength(8)]],
    city: ['', Validators.required],
    state: ['', Validators.required],
    postalCode: ['', [Validators.required, Validators.pattern(/^[0-9A-Za-z -]{4,10}$/)]],
    paymentMethod: ['card', Validators.required],
  });

  ngOnInit(): void {
    const user = this.authState.user();
    if (user) {
      this.form.patchValue({
        fullName: user.name,
        email: user.email,
      });
    }
  }

  placeOrder(): void {
    if (this.form.invalid) {
      this.form.markAllAsTouched();
      return;
    }

    const user = this.authState.user();
    if (!user) {
      void this.router.navigate(['/login'], { queryParams: { returnUrl: '/checkout' } });
      return;
    }

    if (!this.cartStore.items().length) {
      void this.router.navigate(['/cart']);
      return;
    }

    const { paymentMethod, ...shippingAddress } = this.form.getRawValue();
    const payload: OrderCreatePayload = {
      customer: user,
      items: this.cartStore.items(),
      totals: this.cartStore.totals(),
      couponCode: this.cartStore.coupon()?.code ?? null,
      shippingAddress: shippingAddress as ShippingAddress,
      paymentMethod,
    };

    this.error.set(null);
    this.orderState.placeOrder(payload).subscribe({
      next: (order) => {
        this.cartStore.clear();
        void this.router.navigate(['/orders/success', order.id]);
      },
      error: (error: Error) => this.error.set(error.message),
    });
  }
}

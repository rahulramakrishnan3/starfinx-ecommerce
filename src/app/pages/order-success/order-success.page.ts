import { Component, OnDestroy, OnInit, inject } from '@angular/core';
import { ActivatedRoute, RouterLink } from '@angular/router';
import { Subject, takeUntil } from 'rxjs';
import { PriceSummaryComponent } from '../../components/price-summary/price-summary.component';
import { MoneyPipe } from '../../pipes/money.pipe';
import { OrderStateService } from '../../store/order-state.service';

@Component({
  selector: 'app-order-success-page',
  standalone: true,
  imports: [RouterLink, PriceSummaryComponent, MoneyPipe],
  template: `
    <section class="mx-auto max-w-4xl px-4 py-8 sm:px-6 lg:px-8">
      @if (orderState.activeOrder(); as order) {
        <div class="rounded-lg border border-slate-200 bg-white p-6 shadow-sm">
          <p class="text-sm font-semibold uppercase text-emerald-700">Order placed</p>
          <h1 class="mt-2 text-3xl font-bold text-slate-950">Thanks, {{ order.customer.name }}</h1>
          <p class="mt-3 text-sm text-slate-600">Order ID: {{ order.id }}</p>

          <div class="mt-6 space-y-3">
            @for (item of order.items; track item.productId) {
              <div class="flex items-start justify-between gap-4 rounded-lg bg-slate-50 p-3 text-sm">
                <div>
                  <p class="font-semibold text-slate-950">{{ item.product.name }}</p>
                  <p class="mt-1 text-slate-500">Qty {{ item.quantity }}</p>
                </div>
                <p class="font-semibold text-slate-950">{{ item.product.price * item.quantity | money }}</p>
              </div>
            }
          </div>

          <div class="mt-6">
            <app-price-summary [totals]="order.totals" [couponCode]="order.couponCode" />
          </div>

          <a
            routerLink="/"
            class="mt-6 inline-flex h-11 items-center justify-center rounded-lg bg-teal-700 px-5 text-sm font-semibold text-white hover:bg-teal-800"
          >
            Continue Shopping
          </a>
        </div>
      } @else {
        <div class="rounded-lg border border-dashed border-slate-300 bg-white p-10 text-center">
          <h1 class="text-xl font-semibold text-slate-950">Order not found</h1>
          <a routerLink="/" class="mt-5 inline-flex h-11 items-center justify-center rounded-lg bg-teal-700 px-5 text-sm font-semibold text-white hover:bg-teal-800">
            Browse Products
          </a>
        </div>
      }
    </section>
  `,
})
export class OrderSuccessPageComponent implements OnInit, OnDestroy {
  private readonly route = inject(ActivatedRoute);
  private readonly destroy$ = new Subject<void>();
  readonly orderState = inject(OrderStateService);

  ngOnInit(): void {
    this.route.paramMap.pipe(takeUntil(this.destroy$)).subscribe((params) => {
      const id = params.get('id');
      if (id) {
        this.orderState.loadOrder(id);
      }
    });
  }

  ngOnDestroy(): void {
    this.destroy$.next();
    this.destroy$.complete();
  }
}

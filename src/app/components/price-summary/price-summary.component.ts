import { Component, Input } from '@angular/core';
import { environment } from '../../../environments/environment';
import { CartTotals } from '../../models/cart.model';
import { MoneyPipe } from '../../pipes/money.pipe';

@Component({
  selector: 'app-price-summary',
  standalone: true,
  imports: [MoneyPipe],
  template: `
    <section class="rounded-lg border border-slate-200 bg-white p-5 shadow-sm">
      <h2 class="text-base font-semibold text-slate-950">Order Summary</h2>
      <div class="mt-5 space-y-3 text-sm">
        <div class="flex items-center justify-between gap-4 text-slate-600">
          <span>Subtotal</span>
          <span class="font-medium text-slate-950">{{ totals.subtotal | money }}</span>
        </div>
        <div class="flex items-center justify-between gap-4 text-slate-600">
          <span>Discount</span>
          <span class="font-medium text-emerald-700">-{{ totals.discount | money }}</span>
        </div>
        @if (couponCode) {
          <p class="rounded-lg bg-emerald-50 px-3 py-2 text-xs font-semibold text-emerald-700">
            {{ couponCode }} applied
          </p>
        }
        <div class="flex items-center justify-between gap-4 text-slate-600">
          <span>{{ taxLabel }} ({{ taxPercent }}%)</span>
          <span class="font-medium text-slate-950">{{ totals.tax | money }}</span>
        </div>
      </div>
      <div class="mt-5 border-t border-slate-200 pt-5">
        <div class="flex items-center justify-between gap-4">
          <span class="text-sm font-semibold text-slate-700">Total</span>
          <span class="text-xl font-bold text-slate-950">{{ totals.total | money }}</span>
        </div>
      </div>
    </section>
  `,
})
export class PriceSummaryComponent {
  @Input({ required: true }) totals!: CartTotals;
  @Input() couponCode: string | null = null;

  readonly taxLabel = environment.taxLabel;
  readonly taxPercent = environment.taxRate * 100;
}

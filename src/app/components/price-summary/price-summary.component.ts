import { Component, Input } from '@angular/core';
import { environment } from '../../../environments/environment';
import { CartTotals } from '../../models/cart.model';
import { MoneyPipe } from '../../pipes/money.pipe';

@Component({
  selector: 'app-price-summary',
  standalone: true,
  imports: [MoneyPipe],
  templateUrl: './price-summary.component.html',
  styleUrl: './price-summary.component.css',
})
export class PriceSummaryComponent {
  @Input({ required: true }) totals!: CartTotals;
  @Input() couponCode: string | null = null;

  readonly taxLabel = environment.taxLabel;
  readonly taxPercent = environment.taxRate * 100;
}

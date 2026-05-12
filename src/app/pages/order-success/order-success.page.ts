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
  templateUrl: './order-success.page.html',
  styleUrl: './order-success.page.css',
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

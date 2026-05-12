import { Component, EventEmitter, Input, OnChanges, Output } from '@angular/core';
import { clampQuantity } from '../../utils/pricing';

@Component({
  selector: 'app-quantity-control',
  standalone: true,
  template: `
    <div class="inline-grid grid-cols-[2.5rem_3rem_2.5rem] overflow-hidden rounded-lg border border-slate-200 bg-white">
      <button
        type="button"
        class="grid h-10 place-items-center text-lg font-semibold text-slate-700 hover:bg-slate-100 disabled:text-slate-300"
        aria-label="Decrease quantity"
        [disabled]="quantity <= 1"
        (click)="decrease()"
      >
        -
      </button>
      <span class="grid h-10 place-items-center border-x border-slate-200 text-sm font-semibold text-slate-950">
        {{ quantity }}
      </span>
      <button
        type="button"
        class="grid h-10 place-items-center text-lg font-semibold text-slate-700 hover:bg-slate-100 disabled:text-slate-300"
        aria-label="Increase quantity"
        [disabled]="quantity >= max"
        (click)="increase()"
      >
        +
      </button>
    </div>
  `,
})
export class QuantityControlComponent implements OnChanges {
  @Input() quantity = 1;
  @Input() max = 99;
  @Output() readonly quantityChange = new EventEmitter<number>();

  ngOnChanges(): void {
    this.quantity = clampQuantity(this.quantity, this.max);
  }

  decrease(): void {
    this.quantityChange.emit(clampQuantity(this.quantity - 1, this.max));
  }

  increase(): void {
    this.quantityChange.emit(clampQuantity(this.quantity + 1, this.max));
  }
}

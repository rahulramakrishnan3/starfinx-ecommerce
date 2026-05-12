import { Component, EventEmitter, Input, OnChanges, Output } from '@angular/core';
import { clampQuantity } from '../../utils/pricing';

@Component({
  selector: 'app-quantity-control',
  standalone: true,
  templateUrl: './quantity-control.component.html',
  styleUrl: './quantity-control.component.css',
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

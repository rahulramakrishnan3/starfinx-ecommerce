import { Component, EventEmitter, Input, OnChanges, Output, SimpleChanges } from '@angular/core';
import { RouterLink } from '@angular/router';
import { ImageFallbackDirective } from '../../directives/image-fallback.directive';
import { Product } from '../../models/product.model';
import { MoneyPipe } from '../../pipes/money.pipe';

@Component({
  selector: 'app-product-card',
  standalone: true,
  imports: [RouterLink, ImageFallbackDirective, MoneyPipe],
  templateUrl: './product-card.component.html',
  styleUrl: './product-card.component.css',
})
export class ProductCardComponent implements OnChanges {
  @Input({ required: true }) product!: Product;
  @Output() readonly addToCart = new EventEmitter<Product>();

  primaryImage = '';
  isSoldOut = false;

  ngOnChanges(_changes: SimpleChanges): void {
    this.primaryImage = this.product.images[0] ?? '';
    this.isSoldOut = this.product.stock <= 0 || this.product.status !== 'active';
  }
}

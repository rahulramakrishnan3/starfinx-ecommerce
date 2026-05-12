import { Component, EventEmitter, Input, OnChanges, Output, SimpleChanges } from '@angular/core';
import { RouterLink } from '@angular/router';
import { ImageFallbackDirective } from '../../directives/image-fallback.directive';
import { Product } from '../../models/product.model';
import { MoneyPipe } from '../../pipes/money.pipe';

@Component({
  selector: 'app-product-card',
  standalone: true,
  imports: [RouterLink, ImageFallbackDirective, MoneyPipe],
  template: `
    <article class="group flex h-full flex-col overflow-hidden rounded-lg border border-slate-200 bg-white shadow-sm">
      <a [routerLink]="['/product', product.id]" class="block overflow-hidden bg-slate-100">
        <img
          [src]="primaryImage"
          [alt]="product.name"
          appImageFallback
          class="h-56 w-full object-cover transition duration-300 group-hover:scale-105"
        />
      </a>
      <div class="flex flex-1 flex-col gap-4 p-4">
        <div class="space-y-2">
          <div class="flex items-start justify-between gap-3">
            <div>
              <p class="text-xs font-semibold uppercase text-teal-700">{{ product.category }}</p>
              <h2 class="mt-1 text-base font-semibold text-slate-950">{{ product.name }}</h2>
            </div>
            <p class="shrink-0 text-sm font-semibold text-slate-950">{{ product.price | money }}</p>
          </div>
          <p class="line-clamp-2 text-sm leading-6 text-slate-600">{{ product.description }}</p>
        </div>

        <div class="mt-auto flex items-center justify-between gap-3">
          <span
            class="rounded-full px-3 py-1 text-xs font-semibold"
            [class.bg-emerald-50]="!isSoldOut"
            [class.text-emerald-700]="!isSoldOut"
            [class.bg-red-50]="isSoldOut"
            [class.text-red-700]="isSoldOut"
          >
            {{ isSoldOut ? 'Out of stock' : product.stock + ' left' }}
          </span>
          <button
            type="button"
            class="rounded-lg bg-slate-950 px-4 py-2 text-sm font-semibold text-white hover:bg-slate-800 disabled:bg-slate-300"
            [disabled]="isSoldOut"
            (click)="addToCart.emit(product)"
          >
            Add
          </button>
        </div>
      </div>
    </article>
  `,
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

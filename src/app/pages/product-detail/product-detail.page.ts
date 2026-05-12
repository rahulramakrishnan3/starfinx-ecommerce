import { Component, OnDestroy, OnInit, computed, inject, signal } from '@angular/core';
import { ActivatedRoute, RouterLink } from '@angular/router';
import { Subject, takeUntil } from 'rxjs';
import { ImageFallbackDirective } from '../../directives/image-fallback.directive';
import { QuantityControlComponent } from '../../components/quantity-control/quantity-control.component';
import { MoneyPipe } from '../../pipes/money.pipe';
import { CartStoreService } from '../../store/cart-store.service';
import { ProductStateService } from '../../store/product-state.service';

@Component({
  selector: 'app-product-detail-page',
  standalone: true,
  imports: [RouterLink, ImageFallbackDirective, QuantityControlComponent, MoneyPipe],
  template: `
    <section class="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8">
      <a routerLink="/" class="text-sm font-semibold text-teal-700 hover:text-teal-900">Back to products</a>

      @if (productStore.loading()) {
        <div class="mt-8 rounded-lg border border-slate-200 bg-white p-8 text-center">
          <div class="mx-auto size-10 animate-spin rounded-full border-4 border-slate-200 border-t-teal-700"></div>
          <p class="mt-4 text-sm font-medium text-slate-600">Loading product</p>
        </div>
      } @else if (product(); as product) {
        <div class="mt-6 grid gap-8 lg:grid-cols-[minmax(0,1fr)_28rem] lg:items-start">
          <div class="overflow-hidden rounded-lg border border-slate-200 bg-white">
            <img
              [src]="product.images[0]"
              [alt]="product.name"
              appImageFallback
              class="h-[28rem] w-full object-cover"
            />
          </div>

          <div class="rounded-lg border border-slate-200 bg-white p-6 shadow-sm">
            <p class="text-sm font-semibold uppercase text-teal-700">{{ product.category }}</p>
            <h1 class="mt-2 text-3xl font-bold text-slate-950">{{ product.name }}</h1>
            <p class="mt-4 text-3xl font-bold text-slate-950">{{ product.price | money }}</p>
            <p class="mt-4 leading-7 text-slate-600">{{ product.description }}</p>

            <div class="mt-5 flex flex-wrap gap-2">
              @for (tag of product.tags; track tag) {
                <span class="rounded-full bg-slate-100 px-3 py-1 text-xs font-semibold text-slate-600">{{ tag }}</span>
              }
            </div>

            <div class="mt-6 flex flex-wrap items-center gap-4">
              <app-quantity-control [quantity]="quantity()" [max]="product.stock" (quantityChange)="quantity.set($event)" />
              <button
                type="button"
                class="h-11 rounded-lg bg-teal-700 px-5 text-sm font-semibold text-white hover:bg-teal-800 disabled:bg-slate-300"
                [disabled]="product.stock <= 0"
                (click)="addToCart()"
              >
                Add to Cart
              </button>
            </div>

            @if (message()) {
              <p class="mt-4 rounded-lg bg-emerald-50 px-3 py-2 text-sm font-semibold text-emerald-700">{{ message() }}</p>
            }

            <dl class="mt-6 grid grid-cols-2 gap-3 text-sm">
              <div class="rounded-lg bg-slate-50 p-3">
                <dt class="text-slate-500">Rating</dt>
                <dd class="mt-1 font-semibold text-slate-950">{{ product.rating }}/5</dd>
              </div>
              <div class="rounded-lg bg-slate-50 p-3">
                <dt class="text-slate-500">Stock</dt>
                <dd class="mt-1 font-semibold text-slate-950">{{ product.stock }} units</dd>
              </div>
            </dl>
          </div>
        </div>
      } @else {
        <div class="mt-8 rounded-lg border border-dashed border-slate-300 bg-white p-8 text-center">
          <h1 class="text-xl font-semibold text-slate-950">Product not found</h1>
          <p class="mt-2 text-sm text-slate-600">The requested product is unavailable.</p>
        </div>
      }
    </section>
  `,
})
export class ProductDetailPageComponent implements OnInit, OnDestroy {
  private readonly route = inject(ActivatedRoute);
  readonly productStore = inject(ProductStateService);
  private readonly cartStore = inject(CartStoreService);
  private readonly destroy$ = new Subject<void>();

  readonly productId = signal('');
  readonly quantity = signal(1);
  readonly message = signal<string | null>(null);
  readonly product = computed(() => this.productStore.getProductById(this.productId()));

  ngOnInit(): void {
    this.productStore.loadProducts();
    this.route.paramMap.pipe(takeUntil(this.destroy$)).subscribe((params) => {
      this.productId.set(params.get('id') ?? '');
      this.quantity.set(1);
    });
  }

  ngOnDestroy(): void {
    this.destroy$.next();
    this.destroy$.complete();
  }

  addToCart(): void {
    const product = this.product();
    if (!product) {
      return;
    }

    this.cartStore.addProduct(product, this.quantity());
    this.message.set('Added to cart.');
    setTimeout(() => this.message.set(null), 1800);
  }
}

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
  templateUrl: './product-detail.page.html',
  styleUrl: './product-detail.page.css',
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

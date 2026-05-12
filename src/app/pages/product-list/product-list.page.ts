import { Component, OnInit, computed, inject, signal } from '@angular/core';
import { RouterLink } from '@angular/router';
import { LoadingStateComponent } from '../../components/loading-state/loading-state.component';
import { ProductCardComponent } from '../../components/product-card/product-card.component';
import { Product } from '../../models/product.model';
import { AuthStateService } from '../../store/auth-state.service';
import { CartStoreService } from '../../store/cart-store.service';
import { ProductStateService } from '../../store/product-state.service';

@Component({
  selector: 'app-product-list-page',
  standalone: true,
  imports: [RouterLink, ProductCardComponent, LoadingStateComponent],
  template: `
    <section class="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8">
      <div class="grid gap-6 lg:grid-cols-[1fr_auto] lg:items-end">
        <div>
          <p class="text-sm font-semibold uppercase text-teal-700">Catalog</p>
          <h1 class="mt-2 text-3xl font-bold text-slate-950 sm:text-4xl">Shop Starlfinx essentials</h1>
          <p class="mt-3 max-w-2xl text-base leading-7 text-slate-600">
            Curated products with live cart pricing, coupon checks, and checkout totals.
          </p>
        </div>
        @if (authState.isAdmin()) {
          <a
            routerLink="/admin/products"
            class="inline-flex h-11 items-center justify-center rounded-lg bg-slate-950 px-5 text-sm font-semibold text-white hover:bg-slate-800"
          >
            Manage Products
          </a>
        }
      </div>

      <div class="mt-8 grid gap-3 rounded-lg border border-slate-200 bg-white p-4 shadow-sm md:grid-cols-[1fr_16rem]">
        <label class="block">
          <span class="text-xs font-semibold uppercase text-slate-500">Search</span>
          <input
            type="search"
            class="mt-1 h-11 w-full rounded-lg border border-slate-200 px-3 text-sm outline-none focus:border-teal-700 focus:ring-2 focus:ring-teal-100"
            placeholder="Search products"
            [value]="searchTerm()"
            (input)="setSearchTerm($event)"
          />
        </label>
        <label class="block">
          <span class="text-xs font-semibold uppercase text-slate-500">Category</span>
          <select
            class="mt-1 h-11 w-full rounded-lg border border-slate-200 px-3 text-sm outline-none focus:border-teal-700 focus:ring-2 focus:ring-teal-100"
            [value]="selectedCategory()"
            (change)="setCategory($event)"
          >
            <option value="all">All categories</option>
            @for (category of productStore.categories(); track category) {
              <option [value]="category">{{ category }}</option>
            }
          </select>
        </label>
      </div>

      @if (notice()) {
        <div class="mt-4 rounded-lg border border-emerald-200 bg-emerald-50 px-4 py-3 text-sm font-medium text-emerald-700">
          {{ notice() }}
        </div>
      }

      @if (productStore.loading()) {
        <div class="mt-8">
          <app-loading-state label="Loading products" />
        </div>
      } @else {
        @if (filteredProducts().length) {
          <div class="mt-8 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
            @for (product of filteredProducts(); track product.id) {
              <app-product-card [product]="product" (addToCart)="addToCart($event)" />
            }
          </div>
        } @else {
          <div class="mt-8 rounded-lg border border-dashed border-slate-300 bg-white p-8 text-center">
            <h2 class="text-lg font-semibold text-slate-950">No products found</h2>
            <p class="mt-2 text-sm text-slate-600">Try a different search or category.</p>
          </div>
        }
      }
    </section>
  `,
})
export class ProductListPageComponent implements OnInit {
  readonly productStore = inject(ProductStateService);
  readonly authState = inject(AuthStateService);
  private readonly cartStore = inject(CartStoreService);
  readonly searchTerm = signal('');
  readonly selectedCategory = signal('all');
  readonly notice = signal<string | null>(null);
  readonly filteredProducts = computed(() => {
    const query = this.searchTerm().trim().toLowerCase();
    const category = this.selectedCategory();

    return this.productStore.activeProducts().filter((product) => {
      const matchesCategory = category === 'all' || product.category === category;
      const matchesQuery =
        !query ||
        product.name.toLowerCase().includes(query) ||
        product.description.toLowerCase().includes(query) ||
        product.tags.some((tag) => tag.toLowerCase().includes(query));

      return matchesCategory && matchesQuery;
    });
  });

  ngOnInit(): void {
    this.productStore.loadProducts();
  }

  setSearchTerm(event: Event): void {
    this.searchTerm.set((event.target as HTMLInputElement).value);
  }

  setCategory(event: Event): void {
    this.selectedCategory.set((event.target as HTMLSelectElement).value);
  }

  addToCart(product: Product): void {
    this.cartStore.addProduct(product);
    this.notice.set(`${product.name} added to cart.`);
    setTimeout(() => this.notice.set(null), 2000);
  }
}

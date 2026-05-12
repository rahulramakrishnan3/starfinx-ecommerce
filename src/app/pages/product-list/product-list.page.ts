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
  templateUrl: './product-list.page.html',
  styleUrl: './product-list.page.css',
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

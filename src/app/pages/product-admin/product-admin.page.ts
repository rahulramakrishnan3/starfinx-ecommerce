import { Component, OnInit, inject, signal } from '@angular/core';
import { RouterLink } from '@angular/router';
import { finalize } from 'rxjs';
import { LoadingStateComponent } from '../../components/loading-state/loading-state.component';
import { ImageFallbackDirective } from '../../directives/image-fallback.directive';
import { Product } from '../../models/product.model';
import { MoneyPipe } from '../../pipes/money.pipe';
import { ProductStateService } from '../../store/product-state.service';

@Component({
  selector: 'app-product-admin-page',
  standalone: true,
  imports: [RouterLink, LoadingStateComponent, ImageFallbackDirective, MoneyPipe],
  template: `
    <section class="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8">
      <div class="flex flex-wrap items-end justify-between gap-4">
        <div>
          <p class="text-sm font-semibold uppercase text-teal-700">Admin</p>
          <h1 class="mt-2 text-3xl font-bold text-slate-950">Product Management</h1>
        </div>
        <a
          routerLink="/admin/products/new"
          class="inline-flex h-11 items-center justify-center rounded-lg bg-teal-700 px-5 text-sm font-semibold text-white hover:bg-teal-800"
        >
          New Product
        </a>
      </div>

      @if (message()) {
        <div class="mt-4 rounded-lg border border-emerald-200 bg-emerald-50 px-4 py-3 text-sm font-medium text-emerald-700">
          {{ message() }}
        </div>
      }
      @if (error()) {
        <div class="mt-4 rounded-lg border border-red-200 bg-red-50 px-4 py-3 text-sm font-medium text-red-700">
          {{ error() }}
        </div>
      }

      @if (productStore.loading() && !productStore.products().length) {
        <div class="mt-8">
          <app-loading-state label="Loading product catalog" />
        </div>
      } @else {
        <div class="mt-8 overflow-hidden rounded-lg border border-slate-200 bg-white shadow-sm">
          <div class="overflow-x-auto">
            <table class="min-w-full divide-y divide-slate-200 text-sm">
              <thead class="bg-slate-50 text-left text-xs font-semibold uppercase text-slate-500">
                <tr>
                  <th class="px-4 py-3">Product</th>
                  <th class="px-4 py-3">Category</th>
                  <th class="px-4 py-3">Price</th>
                  <th class="px-4 py-3">Stock</th>
                  <th class="px-4 py-3">Status</th>
                  <th class="px-4 py-3 text-right">Actions</th>
                </tr>
              </thead>
              <tbody class="divide-y divide-slate-200">
                @for (product of productStore.products(); track product.id) {
                  <tr>
                    <td class="px-4 py-4">
                      <div class="flex items-center gap-3">
                        <img
                          [src]="product.images[0]"
                          [alt]="product.name"
                          appImageFallback
                          class="size-14 rounded-lg object-cover"
                        />
                        <div>
                          <p class="font-semibold text-slate-950">{{ product.name }}</p>
                          <p class="mt-1 max-w-md truncate text-xs text-slate-500">{{ product.description }}</p>
                        </div>
                      </div>
                    </td>
                    <td class="px-4 py-4 text-slate-600">{{ product.category }}</td>
                    <td class="px-4 py-4 font-semibold text-slate-950">{{ product.price | money }}</td>
                    <td class="px-4 py-4 text-slate-600">{{ product.stock }}</td>
                    <td class="px-4 py-4">
                      <span
                        class="rounded-full px-3 py-1 text-xs font-semibold"
                        [class.bg-emerald-50]="product.status === 'active'"
                        [class.text-emerald-700]="product.status === 'active'"
                        [class.bg-slate-100]="product.status === 'draft'"
                        [class.text-slate-600]="product.status === 'draft'"
                      >
                        {{ product.status }}
                      </span>
                    </td>
                    <td class="px-4 py-4">
                      <div class="flex justify-end gap-2">
                        <a
                          [routerLink]="['/admin/products', product.id, 'edit']"
                          class="inline-flex h-9 items-center justify-center rounded-lg border border-slate-200 px-3 text-xs font-semibold text-slate-700 hover:bg-slate-100"
                        >
                          Edit
                        </a>
                        <button
                          type="button"
                          class="inline-flex h-9 items-center justify-center rounded-lg border border-red-200 px-3 text-xs font-semibold text-red-700 hover:bg-red-50 disabled:opacity-50"
                          [disabled]="deletingId() === product.id"
                          (click)="deleteProduct(product)"
                        >
                          Delete
                        </button>
                      </div>
                    </td>
                  </tr>
                }
              </tbody>
            </table>
          </div>
        </div>
      }
    </section>
  `,
})
export class ProductAdminPageComponent implements OnInit {
  readonly productStore = inject(ProductStateService);
  readonly deletingId = signal<string | null>(null);
  readonly message = signal<string | null>(null);
  readonly error = signal<string | null>(null);

  ngOnInit(): void {
    this.productStore.loadProducts();
  }

  deleteProduct(product: Product): void {
    const confirmed = confirm(`Delete ${product.name} from the catalog?`);
    if (!confirmed) {
      return;
    }

    this.deletingId.set(product.id);
    this.error.set(null);
    this.productStore.deleteProduct(product.id).pipe(finalize(() => this.deletingId.set(null))).subscribe({
      next: () => {
        this.message.set(`${product.name} deleted.`);
        setTimeout(() => this.message.set(null), 2000);
      },
      error: (error: Error) => this.error.set(error.message),
    });
  }
}

import { Component, OnDestroy, OnInit, inject, signal } from '@angular/core';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { ActivatedRoute, Router, RouterLink } from '@angular/router';
import { Subject, takeUntil } from 'rxjs';
import { ProductPayload, ProductStatus } from '../../models/product.model';
import { ProductStateService } from '../../store/product-state.service';
import { positiveMoneyValidator } from '../../utils/validators';

@Component({
  selector: 'app-product-form-page',
  standalone: true,
  imports: [ReactiveFormsModule, RouterLink],
  template: `
    <section class="mx-auto max-w-5xl px-4 py-8 sm:px-6 lg:px-8">
      <a routerLink="/admin/products" class="text-sm font-semibold text-teal-700 hover:text-teal-900">Back to management</a>
      <div class="mt-4">
        <p class="text-sm font-semibold uppercase text-teal-700">Catalog</p>
        <h1 class="mt-2 text-3xl font-bold text-slate-950">{{ isEdit() ? 'Update Product' : 'Create Product' }}</h1>
      </div>

      <form class="mt-8 rounded-lg border border-slate-200 bg-white p-5 shadow-sm" [formGroup]="form" (ngSubmit)="submit()">
        <div class="grid gap-4 sm:grid-cols-2">
          <label class="block">
            <span class="text-sm font-semibold text-slate-700">Name</span>
            <input
              type="text"
              class="mt-2 h-11 w-full rounded-lg border border-slate-200 px-3 text-sm outline-none focus:border-teal-700 focus:ring-2 focus:ring-teal-100"
              formControlName="name"
            />
          </label>
          <label class="block">
            <span class="text-sm font-semibold text-slate-700">Category</span>
            <input
              type="text"
              class="mt-2 h-11 w-full rounded-lg border border-slate-200 px-3 text-sm outline-none focus:border-teal-700 focus:ring-2 focus:ring-teal-100"
              formControlName="category"
            />
          </label>
          <label class="block">
            <span class="text-sm font-semibold text-slate-700">Price</span>
            <input
              type="number"
              min="0"
              step="0.01"
              class="mt-2 h-11 w-full rounded-lg border border-slate-200 px-3 text-sm outline-none focus:border-teal-700 focus:ring-2 focus:ring-teal-100"
              formControlName="price"
            />
          </label>
          <label class="block">
            <span class="text-sm font-semibold text-slate-700">Stock</span>
            <input
              type="number"
              min="0"
              step="1"
              class="mt-2 h-11 w-full rounded-lg border border-slate-200 px-3 text-sm outline-none focus:border-teal-700 focus:ring-2 focus:ring-teal-100"
              formControlName="stock"
            />
          </label>
          <label class="block sm:col-span-2">
            <span class="text-sm font-semibold text-slate-700">Description</span>
            <textarea
              rows="5"
              class="mt-2 w-full resize-y rounded-lg border border-slate-200 px-3 py-3 text-sm outline-none focus:border-teal-700 focus:ring-2 focus:ring-teal-100"
              formControlName="description"
            ></textarea>
          </label>
          <label class="block sm:col-span-2">
            <span class="text-sm font-semibold text-slate-700">Image URLs</span>
            <textarea
              rows="4"
              class="mt-2 w-full resize-y rounded-lg border border-slate-200 px-3 py-3 text-sm outline-none focus:border-teal-700 focus:ring-2 focus:ring-teal-100"
              formControlName="imageUrls"
            ></textarea>
          </label>
          <label class="block">
            <span class="text-sm font-semibold text-slate-700">Tags</span>
            <input
              type="text"
              class="mt-2 h-11 w-full rounded-lg border border-slate-200 px-3 text-sm outline-none focus:border-teal-700 focus:ring-2 focus:ring-teal-100"
              formControlName="tags"
            />
          </label>
          <label class="block">
            <span class="text-sm font-semibold text-slate-700">Status</span>
            <select
              class="mt-2 h-11 w-full rounded-lg border border-slate-200 px-3 text-sm outline-none focus:border-teal-700 focus:ring-2 focus:ring-teal-100"
              formControlName="status"
            >
              <option value="active">Active</option>
              <option value="draft">Draft</option>
            </select>
          </label>
          <label class="flex items-center gap-3 rounded-lg border border-slate-200 p-3 sm:col-span-2">
            <input type="checkbox" class="size-4 accent-teal-700" formControlName="featured" />
            <span class="text-sm font-semibold text-slate-700">Feature product</span>
          </label>
        </div>

        @if (error()) {
          <p class="mt-4 rounded-lg bg-red-50 px-3 py-2 text-sm font-medium text-red-700">{{ error() }}</p>
        }

        <div class="mt-6 flex flex-wrap justify-end gap-3">
          <a
            routerLink="/admin/products"
            class="inline-flex h-11 items-center justify-center rounded-lg border border-slate-200 px-5 text-sm font-semibold text-slate-700 hover:bg-slate-100"
          >
            Cancel
          </a>
          <button
            type="submit"
            class="h-11 rounded-lg bg-teal-700 px-5 text-sm font-semibold text-white hover:bg-teal-800 disabled:bg-slate-300"
            [disabled]="form.invalid || saving()"
          >
            {{ isEdit() ? 'Save Changes' : 'Create Product' }}
          </button>
        </div>
      </form>
    </section>
  `,
})
export class ProductFormPageComponent implements OnInit, OnDestroy {
  private readonly fb = inject(FormBuilder);
  private readonly route = inject(ActivatedRoute);
  private readonly router = inject(Router);
  private readonly destroy$ = new Subject<void>();
  private patchedProductId: string | null = null;
  readonly productStore = inject(ProductStateService);
  readonly isEdit = signal(false);
  readonly productId = signal<string | null>(null);
  readonly saving = signal(false);
  readonly error = signal<string | null>(null);
  readonly form = this.fb.nonNullable.group({
    name: ['', [Validators.required, Validators.minLength(3)]],
    price: [0, [Validators.required, positiveMoneyValidator()]],
    category: ['', Validators.required],
    description: ['', [Validators.required, Validators.minLength(12)]],
    imageUrls: ['', Validators.required],
    stock: [1, [Validators.required, Validators.min(0)]],
    tags: [''],
    featured: [false],
    status: ['active' as ProductStatus, Validators.required],
  });

  ngOnInit(): void {
    this.productStore.loadProducts();
    this.route.paramMap.pipe(takeUntil(this.destroy$)).subscribe((params) => {
      const id = params.get('id');
      this.productId.set(id);
      this.isEdit.set(!!id);
      this.patchFormFromProduct();
    });

    this.productStore.products$.pipe(takeUntil(this.destroy$)).subscribe(() => this.patchFormFromProduct());
  }

  ngOnDestroy(): void {
    this.destroy$.next();
    this.destroy$.complete();
  }

  submit(): void {
    if (this.form.invalid) {
      this.form.markAllAsTouched();
      return;
    }

    this.saving.set(true);
    this.error.set(null);
    const id = this.productId();
    const request = id
      ? this.productStore.updateProduct(id, this.toPayload())
      : this.productStore.createProduct(this.toPayload());

    request.subscribe({
      next: () => void this.router.navigate(['/admin/products']),
      error: (error: Error) => {
        this.error.set(error.message);
        this.saving.set(false);
      },
      complete: () => this.saving.set(false),
    });
  }

  private patchFormFromProduct(): void {
    const id = this.productId();
    if (!id || this.patchedProductId === id) {
      return;
    }

    const product = this.productStore.getProductById(id);
    if (!product) {
      return;
    }

    this.form.patchValue({
      name: product.name,
      price: product.price,
      category: product.category,
      description: product.description,
      imageUrls: product.images.join('\n'),
      stock: product.stock,
      tags: product.tags.join(', '),
      featured: product.featured,
      status: product.status,
    });
    this.patchedProductId = id;
  }

  private toPayload(): ProductPayload {
    const value = this.form.getRawValue();
    return {
      name: value.name,
      price: Number(value.price),
      category: value.category,
      description: value.description,
      images: value.imageUrls.split(/\n|,/).map((image) => image.trim()).filter(Boolean),
      stock: Number(value.stock),
      tags: value.tags.split(',').map((tag) => tag.trim()).filter(Boolean),
      featured: value.featured,
      status: value.status,
    };
  }
}

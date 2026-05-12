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
  templateUrl: './product-form.page.html',
  styleUrl: './product-form.page.css',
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

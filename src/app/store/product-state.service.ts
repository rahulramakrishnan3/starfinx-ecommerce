import { Injectable, computed, inject } from '@angular/core';
import { toSignal } from '@angular/core/rxjs-interop';
import { BehaviorSubject, Observable, catchError, finalize, tap, throwError } from 'rxjs';
import { Product, ProductPayload } from '../models/product.model';
import { ProductService } from '../services/product.service';
import { CartStoreService } from './cart-store.service';

@Injectable({
  providedIn: 'root',
})
export class ProductStateService {
  private readonly productService = inject(ProductService);
  private readonly cartStore = inject(CartStoreService);
  private readonly productsSubject = new BehaviorSubject<Product[]>([]);
  private readonly loadingSubject = new BehaviorSubject(false);
  private readonly errorSubject = new BehaviorSubject<string | null>(null);
  private hasLoaded = false;

  readonly products$ = this.productsSubject.asObservable();
  readonly loading$ = this.loadingSubject.asObservable();
  readonly error$ = this.errorSubject.asObservable();
  readonly products = toSignal(this.products$, { initialValue: [] });
  readonly loading = toSignal(this.loading$, { initialValue: false });
  readonly error = toSignal(this.error$, { initialValue: null });
  readonly activeProducts = computed(() => this.products().filter((product) => product.status === 'active'));
  readonly categories = computed(() =>
    Array.from(new Set(this.activeProducts().map((product) => product.category))).sort((first, second) =>
      first.localeCompare(second),
    ),
  );
  readonly featuredProducts = computed(() => this.activeProducts().filter((product) => product.featured));

  loadProducts(force = false): void {
    if (this.hasLoaded && !force) {
      return;
    }

    this.loadingSubject.next(true);
    this.errorSubject.next(null);
    this.productService
      .getProducts()
      .pipe(finalize(() => this.loadingSubject.next(false)))
      .subscribe({
        next: (products) => {
          this.hasLoaded = true;
          this.productsSubject.next(products);
        },
        error: (error: Error) => this.errorSubject.next(error.message),
      });
  }

  createProduct(payload: ProductPayload): Observable<Product> {
    this.loadingSubject.next(true);
    this.errorSubject.next(null);
    return this.productService.createProduct(payload).pipe(
      tap((product) => this.productsSubject.next([product, ...this.productsSubject.value])),
      catchError((error: Error) => {
        this.errorSubject.next(error.message);
        return throwError(() => error);
      }),
      finalize(() => this.loadingSubject.next(false)),
    );
  }

  updateProduct(id: string, payload: ProductPayload): Observable<Product> {
    this.loadingSubject.next(true);
    this.errorSubject.next(null);
    return this.productService.updateProduct(id, payload).pipe(
      tap((updatedProduct) => {
        this.productsSubject.next(
          this.productsSubject.value.map((product) => (product.id === id ? updatedProduct : product)),
        );
        this.cartStore.syncProduct(updatedProduct);
      }),
      catchError((error: Error) => {
        this.errorSubject.next(error.message);
        return throwError(() => error);
      }),
      finalize(() => this.loadingSubject.next(false)),
    );
  }

  deleteProduct(id: string): Observable<void> {
    this.loadingSubject.next(true);
    this.errorSubject.next(null);
    return this.productService.deleteProduct(id).pipe(
      tap(() => {
        this.productsSubject.next(this.productsSubject.value.filter((product) => product.id !== id));
        this.cartStore.removeItem(id);
      }),
      catchError((error: Error) => {
        this.errorSubject.next(error.message);
        return throwError(() => error);
      }),
      finalize(() => this.loadingSubject.next(false)),
    );
  }

  getProductById(id: string): Product | undefined {
    return this.products().find((product) => product.id === id);
  }
}

import { Injectable, inject } from '@angular/core';
import { Observable, delay, of, throwError } from 'rxjs';
import { environment } from '../../environments/environment';
import { Product, ProductPayload } from '../models/product.model';
import { STORAGE_KEYS } from '../utils/storage-keys';
import { ApiService } from './api.service';
import { StorageService } from './storage.service';

@Injectable({
  providedIn: 'root',
})
export class ProductService {
  private readonly api = inject(ApiService);
  private readonly storage = inject(StorageService);

  getProducts(): Observable<Product[]> {
    if (!environment.useMockApi) {
      return this.api.get<Product[]>('/products');
    }

    return of(this.readProducts()).pipe(delay(250));
  }

  getProduct(id: string): Observable<Product> {
    if (!environment.useMockApi) {
      return this.api.get<Product>(`/products/${id}`);
    }

    const product = this.readProducts().find((item) => item.id === id);
    return product ? of(product).pipe(delay(150)) : throwError(() => new Error('Product was not found.'));
  }

  createProduct(payload: ProductPayload): Observable<Product> {
    if (!environment.useMockApi) {
      return this.api.post<Product>('/products', payload);
    }

    try {
      const product = this.createProductFromPayload(payload);
      this.writeProducts([product, ...this.readProducts()]);
      return of(product).pipe(delay(250));
    } catch (error) {
      return throwError(() => this.toError(error));
    }
  }

  updateProduct(id: string, payload: ProductPayload): Observable<Product> {
    if (!environment.useMockApi) {
      return this.api.put<Product>(`/products/${id}`, payload);
    }

    const products = this.readProducts();
    const index = products.findIndex((item) => item.id === id);
    if (index < 0) {
      return throwError(() => new Error('Product was not found.'));
    }

    let updatedProduct: Product;
    try {
      updatedProduct = {
        ...products[index],
        ...this.sanitizePayload(payload),
        id,
        createdAt: products[index].createdAt,
        updatedAt: new Date().toISOString(),
      };
    } catch (error) {
      return throwError(() => this.toError(error));
    }

    products[index] = updatedProduct;
    this.writeProducts(products);
    return of(updatedProduct).pipe(delay(250));
  }

  deleteProduct(id: string): Observable<void> {
    if (!environment.useMockApi) {
      return this.api.delete<void>(`/products/${id}`);
    }

    const products = this.readProducts();
    if (!products.some((item) => item.id === id)) {
      return throwError(() => new Error('Product was not found.'));
    }

    this.writeProducts(products.filter((item) => item.id !== id));
    return of(undefined).pipe(delay(200));
  }

  private createProductFromPayload(payload: ProductPayload): Product {
    const now = new Date().toISOString();
    return {
      id: this.createId('product'),
      rating: 4.6,
      createdAt: now,
      updatedAt: now,
      ...this.sanitizePayload(payload),
    };
  }

  private sanitizePayload(payload: ProductPayload): ProductPayload {
    if (!payload.name.trim()) {
      throw new Error('Product name is required.');
    }
    if (payload.price <= 0) {
      throw new Error('Product price must be greater than zero.');
    }
    if (!payload.category.trim()) {
      throw new Error('Product category is required.');
    }
    if (!payload.description.trim()) {
      throw new Error('Product description is required.');
    }

    return {
      name: payload.name.trim(),
      price: Number(payload.price),
      category: payload.category.trim(),
      description: payload.description.trim(),
      images: payload.images.map((image) => image.trim()).filter(Boolean),
      stock: Math.max(0, Math.trunc(payload.stock)),
      tags: payload.tags.map((tag) => tag.trim()).filter(Boolean),
      featured: payload.featured,
      status: payload.status,
    };
  }

  private readProducts(): Product[] {
    const products = this.storage.getJson<Product[]>(STORAGE_KEYS.products, []);
    if (products.length) {
      return products;
    }

    this.writeProducts(SEED_PRODUCTS);
    return SEED_PRODUCTS;
  }

  private writeProducts(products: Product[]): void {
    this.storage.setJson(STORAGE_KEYS.products, products);
  }

  private createId(prefix: string): string {
    return `${prefix}-${Date.now()}-${Math.random().toString(36).slice(2, 9)}`;
  }

  private toError(error: unknown): Error {
    return error instanceof Error ? error : new Error('Unable to save product.');
  }
}

const SEED_PRODUCTS: Product[] = [
  {
    id: 'aurora-lamp',
    name: 'Aurora Smart Lamp',
    price: 6499,
    category: 'Smart Home',
    description: 'A compact ambient lamp with adaptive scenes, app controls, and low-energy LEDs.',
    images: ['https://images.unsplash.com/photo-1507473885765-e6ed057f782c?auto=format&fit=crop&w=900&q=80'],
    stock: 18,
    tags: ['lighting', 'smart', 'energy saver'],
    rating: 4.7,
    featured: true,
    status: 'active',
    createdAt: '2026-04-22T10:00:00.000Z',
    updatedAt: '2026-04-22T10:00:00.000Z',
  },
  {
    id: 'momentum-backpack',
    name: 'Momentum Travel Backpack',
    price: 5299,
    category: 'Travel',
    description: 'A structured everyday backpack with a laptop sleeve, rain cover, and quick-access pockets.',
    images: ['https://images.unsplash.com/photo-1553062407-98eeb64c6a62?auto=format&fit=crop&w=900&q=80'],
    stock: 24,
    tags: ['travel', 'work', 'water resistant'],
    rating: 4.5,
    featured: true,
    status: 'active',
    createdAt: '2026-04-21T10:00:00.000Z',
    updatedAt: '2026-04-21T10:00:00.000Z',
  },
  {
    id: 'kinetic-watch',
    name: 'Kinetic Fitness Watch',
    price: 11999,
    category: 'Wearables',
    description: 'A fitness watch with sleep tracking, GPS workouts, heart-rate alerts, and seven-day battery life.',
    images: ['https://images.unsplash.com/photo-1523275335684-37898b6baf30?auto=format&fit=crop&w=900&q=80'],
    stock: 13,
    tags: ['fitness', 'gps', 'health'],
    rating: 4.8,
    featured: true,
    status: 'active',
    createdAt: '2026-04-20T10:00:00.000Z',
    updatedAt: '2026-04-20T10:00:00.000Z',
  },
  {
    id: 'sonic-pods',
    name: 'Sonic Pods Pro',
    price: 8999,
    category: 'Audio',
    description: 'Noise-cancelling earbuds with spatial audio, clear calls, and wireless charging.',
    images: ['https://images.unsplash.com/photo-1606220588913-b3aacb4d2f46?auto=format&fit=crop&w=900&q=80'],
    stock: 30,
    tags: ['audio', 'wireless', 'noise cancelling'],
    rating: 4.6,
    featured: false,
    status: 'active',
    createdAt: '2026-04-19T10:00:00.000Z',
    updatedAt: '2026-04-19T10:00:00.000Z',
  },
  {
    id: 'studio-hoodie',
    name: 'Studio Knit Hoodie',
    price: 2799,
    category: 'Apparel',
    description: 'A mid-weight cotton hoodie with a relaxed fit, dense knit texture, and reinforced seams.',
    images: ['https://images.unsplash.com/photo-1556821840-3a63f95609a7?auto=format&fit=crop&w=900&q=80'],
    stock: 44,
    tags: ['apparel', 'cotton', 'daily wear'],
    rating: 4.4,
    featured: false,
    status: 'active',
    createdAt: '2026-04-18T10:00:00.000Z',
    updatedAt: '2026-04-18T10:00:00.000Z',
  },
  {
    id: 'orbit-desk-mat',
    name: 'Orbit Desk Mat',
    price: 1499,
    category: 'Workspace',
    description: 'A large anti-slip desk mat with stitched edges and a smooth surface for precise mouse movement.',
    images: ['https://images.unsplash.com/photo-1516321318423-f06f85e504b3?auto=format&fit=crop&w=900&q=80'],
    stock: 52,
    tags: ['workspace', 'desk', 'setup'],
    rating: 4.3,
    featured: false,
    status: 'active',
    createdAt: '2026-04-17T10:00:00.000Z',
    updatedAt: '2026-04-17T10:00:00.000Z',
  },
];

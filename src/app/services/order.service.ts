import { Injectable, inject } from '@angular/core';
import { Observable, delay, of } from 'rxjs';
import { environment } from '../../environments/environment';
import { Order, OrderCreatePayload } from '../models/order.model';
import { STORAGE_KEYS } from '../utils/storage-keys';
import { ApiService } from './api.service';
import { StorageService } from './storage.service';

@Injectable({
  providedIn: 'root',
})
export class OrderService {
  private readonly api = inject(ApiService);
  private readonly storage = inject(StorageService);

  createOrder(payload: OrderCreatePayload): Observable<Order> {
    if (!environment.useMockApi) {
      return this.api.post<Order>('/orders', payload);
    }

    const order: Order = {
      id: this.createId('order'),
      status: 'placed',
      createdAt: new Date().toISOString(),
      ...payload,
    };

    this.writeOrders([order, ...this.readOrders()]);
    return of(order).pipe(delay(300));
  }

  getOrdersForUser(userId: string): Observable<Order[]> {
    if (!environment.useMockApi) {
      return this.api.get<Order[]>('/orders', { userId });
    }

    return of(this.readOrders().filter((order) => order.customer.id === userId)).pipe(delay(200));
  }

  getOrder(id: string): Observable<Order | null> {
    if (!environment.useMockApi) {
      return this.api.get<Order>(`/orders/${id}`);
    }

    return of(this.readOrders().find((order) => order.id === id) ?? null).pipe(delay(150));
  }

  private readOrders(): Order[] {
    return this.storage.getJson<Order[]>(STORAGE_KEYS.orders, []);
  }

  private writeOrders(orders: Order[]): void {
    this.storage.setJson(STORAGE_KEYS.orders, orders);
  }

  private createId(prefix: string): string {
    return `${prefix}-${Date.now()}-${Math.random().toString(36).slice(2, 9)}`;
  }
}

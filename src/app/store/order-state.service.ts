import { Injectable, inject } from '@angular/core';
import { toSignal } from '@angular/core/rxjs-interop';
import { BehaviorSubject, Observable, catchError, finalize, tap, throwError } from 'rxjs';
import { Order, OrderCreatePayload } from '../models/order.model';
import { OrderService } from '../services/order.service';

@Injectable({
  providedIn: 'root',
})
export class OrderStateService {
  private readonly orderService = inject(OrderService);
  private readonly ordersSubject = new BehaviorSubject<Order[]>([]);
  private readonly activeOrderSubject = new BehaviorSubject<Order | null>(null);
  private readonly loadingSubject = new BehaviorSubject(false);
  private readonly errorSubject = new BehaviorSubject<string | null>(null);

  readonly orders$ = this.ordersSubject.asObservable();
  readonly activeOrder$ = this.activeOrderSubject.asObservable();
  readonly loading$ = this.loadingSubject.asObservable();
  readonly error$ = this.errorSubject.asObservable();
  readonly orders = toSignal(this.orders$, { initialValue: [] });
  readonly activeOrder = toSignal(this.activeOrder$, { initialValue: null });
  readonly loading = toSignal(this.loading$, { initialValue: false });
  readonly error = toSignal(this.error$, { initialValue: null });

  loadOrdersForUser(userId: string): void {
    this.loadingSubject.next(true);
    this.orderService
      .getOrdersForUser(userId)
      .pipe(finalize(() => this.loadingSubject.next(false)))
      .subscribe({
        next: (orders) => this.ordersSubject.next(orders),
        error: (error: Error) => this.errorSubject.next(error.message),
      });
  }

  loadOrder(id: string): void {
    this.loadingSubject.next(true);
    this.orderService
      .getOrder(id)
      .pipe(finalize(() => this.loadingSubject.next(false)))
      .subscribe({
        next: (order) => this.activeOrderSubject.next(order),
        error: (error: Error) => this.errorSubject.next(error.message),
      });
  }

  placeOrder(payload: OrderCreatePayload): Observable<Order> {
    this.loadingSubject.next(true);
    this.errorSubject.next(null);
    return this.orderService.createOrder(payload).pipe(
      tap((order) => {
        this.ordersSubject.next([order, ...this.ordersSubject.value]);
        this.activeOrderSubject.next(order);
      }),
      catchError((error: Error) => {
        this.errorSubject.next(error.message);
        return throwError(() => error);
      }),
      finalize(() => this.loadingSubject.next(false)),
    );
  }
}

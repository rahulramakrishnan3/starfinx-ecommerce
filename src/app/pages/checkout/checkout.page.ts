import { Component, OnInit, inject, signal } from '@angular/core';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { Router, RouterLink } from '@angular/router';
import { PriceSummaryComponent } from '../../components/price-summary/price-summary.component';
import { AutofocusDirective } from '../../directives/autofocus.directive';
import { MoneyPipe } from '../../pipes/money.pipe';
import { OrderCreatePayload, ShippingAddress } from '../../models/order.model';
import { AuthStateService } from '../../store/auth-state.service';
import { CartStoreService } from '../../store/cart-store.service';
import { OrderStateService } from '../../store/order-state.service';

@Component({
  selector: 'app-checkout-page',
  standalone: true,
  imports: [ReactiveFormsModule, RouterLink, PriceSummaryComponent, MoneyPipe, AutofocusDirective],
  templateUrl: './checkout.page.html',
  styleUrl: './checkout.page.css',
})
export class CheckoutPageComponent implements OnInit {
  private readonly fb = inject(FormBuilder);
  private readonly authState = inject(AuthStateService);
  private readonly router = inject(Router);
  readonly cartStore = inject(CartStoreService);
  readonly orderState = inject(OrderStateService);
  readonly error = signal<string | null>(null);
  readonly form = this.fb.nonNullable.group({
    fullName: ['', [Validators.required, Validators.minLength(2)]],
    email: ['', [Validators.required, Validators.email]],
    addressLine: ['', [Validators.required, Validators.minLength(8)]],
    city: ['', Validators.required],
    state: ['', Validators.required],
    postalCode: ['', [Validators.required, Validators.pattern(/^[0-9A-Za-z -]{4,10}$/)]],
    paymentMethod: ['card', Validators.required],
  });

  ngOnInit(): void {
    const user = this.authState.user();
    if (user) {
      this.form.patchValue({
        fullName: user.name,
        email: user.email,
      });
    }
  }

  placeOrder(): void {
    if (this.form.invalid) {
      this.form.markAllAsTouched();
      return;
    }

    const user = this.authState.user();
    if (!user) {
      void this.router.navigate(['/login'], { queryParams: { returnUrl: '/checkout' } });
      return;
    }

    if (!this.cartStore.items().length) {
      void this.router.navigate(['/cart']);
      return;
    }

    const { paymentMethod, ...shippingAddress } = this.form.getRawValue();
    const payload: OrderCreatePayload = {
      customer: user,
      items: this.cartStore.items(),
      totals: this.cartStore.totals(),
      couponCode: this.cartStore.coupon()?.code ?? null,
      shippingAddress: shippingAddress as ShippingAddress,
      paymentMethod,
    };

    this.error.set(null);
    this.orderState.placeOrder(payload).subscribe({
      next: (order) => {
        this.cartStore.clear();
        void this.router.navigate(['/orders/success', order.id]);
      },
      error: (error: Error) => this.error.set(error.message),
    });
  }
}

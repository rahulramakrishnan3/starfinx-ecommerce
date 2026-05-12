import { Component, inject, signal } from '@angular/core';
import { FormControl, ReactiveFormsModule, Validators } from '@angular/forms';
import { RouterLink } from '@angular/router';
import { finalize } from 'rxjs';
import { PriceSummaryComponent } from '../../components/price-summary/price-summary.component';
import { QuantityControlComponent } from '../../components/quantity-control/quantity-control.component';
import { ImageFallbackDirective } from '../../directives/image-fallback.directive';
import { MoneyPipe } from '../../pipes/money.pipe';
import { CouponService } from '../../services/coupon.service';
import { CartStoreService } from '../../store/cart-store.service';
import { couponCodeValidator } from '../../utils/validators';

@Component({
  selector: 'app-cart-page',
  standalone: true,
  imports: [ReactiveFormsModule, RouterLink, ImageFallbackDirective, QuantityControlComponent, PriceSummaryComponent, MoneyPipe],
  templateUrl: './cart.page.html',
  styleUrl: './cart.page.css',
})
export class CartPageComponent {
  readonly cartStore = inject(CartStoreService);
  private readonly couponService = inject(CouponService);
  readonly couponControl = new FormControl('', {
    nonNullable: true,
    validators: [Validators.required, couponCodeValidator()],
  });
  readonly applyingCoupon = signal(false);
  readonly couponMessage = signal<string | null>(null);
  readonly couponMessageType = signal<'success' | 'error'>('success');

  applyCoupon(): void {
    if (this.couponControl.invalid) {
      this.couponControl.markAsTouched();
      return;
    }

    this.applyingCoupon.set(true);
    this.couponService.validateCoupon(this.couponControl.value, this.cartStore.items(), this.cartStore.subtotal()).pipe(
      finalize(() => this.applyingCoupon.set(false)),
    ).subscribe({
      next: (result) => {
        this.couponMessage.set(result.message);
        this.couponMessageType.set(result.valid ? 'success' : 'error');
        if (result.valid && result.coupon) {
          this.cartStore.applyCoupon(result.coupon);
        }
      },
      error: (error: Error) => {
        this.couponMessage.set(error.message);
        this.couponMessageType.set('error');
      },
    });
  }

  removeCoupon(): void {
    this.cartStore.removeCoupon();
    this.couponControl.reset('');
    this.couponMessage.set(null);
  }
}

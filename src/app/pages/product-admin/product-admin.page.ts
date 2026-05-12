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
  templateUrl: './product-admin.page.html',
  styleUrl: './product-admin.page.css',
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

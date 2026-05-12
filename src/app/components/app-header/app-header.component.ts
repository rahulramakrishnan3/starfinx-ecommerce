import { Component, inject, signal } from '@angular/core';
import { Router, RouterLink, RouterLinkActive } from '@angular/router';
import { AuthStateService } from '../../store/auth-state.service';
import { CartStoreService } from '../../store/cart-store.service';

@Component({
  selector: 'app-header',
  standalone: true,
  imports: [RouterLink, RouterLinkActive],
  templateUrl: './app-header.component.html',
  styleUrl: './app-header.component.css',
})
export class AppHeaderComponent {
  readonly authState = inject(AuthStateService);
  readonly cartStore = inject(CartStoreService);
  private readonly router = inject(Router);
  readonly menuOpen = signal(false);

  closeMenu(): void {
    this.menuOpen.set(false);
  }

  logout(): void {
    this.authState.logout();
    this.closeMenu();
    void this.router.navigate(['/login']);
  }
}

import { Component, inject, signal } from '@angular/core';
import { Router, RouterLink, RouterLinkActive } from '@angular/router';
import { AuthStateService } from '../../store/auth-state.service';
import { CartStoreService } from '../../store/cart-store.service';

@Component({
  selector: 'app-header',
  standalone: true,
  imports: [RouterLink, RouterLinkActive],
  template: `
    <header class="sticky top-0 z-40 border-b border-slate-200 bg-white/95 backdrop-blur">
      <nav class="mx-auto flex min-h-18 max-w-7xl items-center justify-between px-4 py-3 sm:px-6 lg:px-8">
        <a routerLink="/" class="flex items-center gap-3 font-semibold text-slate-950" (click)="closeMenu()">
          <span class="grid size-10 place-items-center rounded-lg bg-teal-700 text-sm font-bold text-white">SF</span>
          <span class="text-lg">Starlfinx</span>
        </a>

        <button
          type="button"
          class="grid size-10 place-items-center rounded-lg border border-slate-200 text-slate-700 md:hidden"
          aria-label="Toggle navigation"
          (click)="menuOpen.set(!menuOpen())"
        >
          <span class="h-0.5 w-5 bg-current"></span>
        </button>

        <div
          class="absolute left-0 right-0 top-[4.5rem] border-b border-slate-200 bg-white px-4 py-4 shadow-sm md:static md:flex md:items-center md:gap-6 md:border-0 md:bg-transparent md:p-0 md:shadow-none"
          [class.hidden]="!menuOpen()"
        >
          <div class="flex flex-col gap-1 md:flex-row md:items-center md:gap-2">
            <a
              routerLink="/"
              routerLinkActive="bg-slate-100 text-slate-950"
              [routerLinkActiveOptions]="{ exact: true }"
              class="rounded-lg px-3 py-2 text-sm font-medium text-slate-600 hover:bg-slate-100 hover:text-slate-950"
              (click)="closeMenu()"
            >
              Products
            </a>
            <a
              routerLink="/cart"
              routerLinkActive="bg-slate-100 text-slate-950"
              class="rounded-lg px-3 py-2 text-sm font-medium text-slate-600 hover:bg-slate-100 hover:text-slate-950"
              (click)="closeMenu()"
            >
              Cart
              @if (cartStore.itemCount() > 0) {
                <span class="ml-1 rounded-full bg-amber-400 px-2 py-0.5 text-xs font-semibold text-slate-950">
                  {{ cartStore.itemCount() }}
                </span>
              }
            </a>
            @if (authState.isAdmin()) {
              <a
                routerLink="/admin/products"
                routerLinkActive="bg-slate-100 text-slate-950"
                class="rounded-lg px-3 py-2 text-sm font-medium text-slate-600 hover:bg-slate-100 hover:text-slate-950"
                (click)="closeMenu()"
              >
                Manage
              </a>
            }
          </div>

          <div class="mt-4 flex flex-col gap-2 md:mt-0 md:flex-row md:items-center">
            @if (authState.user(); as user) {
              <span class="rounded-lg bg-slate-100 px-3 py-2 text-sm font-medium text-slate-600">{{ user.name }}</span>
              <button
                type="button"
                class="rounded-lg bg-slate-950 px-4 py-2 text-sm font-semibold text-white hover:bg-slate-800"
                (click)="logout()"
              >
                Logout
              </button>
            } @else {
              <a
                routerLink="/login"
                class="rounded-lg px-4 py-2 text-sm font-semibold text-slate-700 hover:bg-slate-100"
                (click)="closeMenu()"
              >
                Login
              </a>
              <a
                routerLink="/signup"
                class="rounded-lg bg-teal-700 px-4 py-2 text-sm font-semibold text-white hover:bg-teal-800"
                (click)="closeMenu()"
              >
                Signup
              </a>
            }
          </div>
        </div>
      </nav>
    </header>
  `,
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

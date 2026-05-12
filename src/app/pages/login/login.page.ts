import { Component, OnInit, inject, signal } from '@angular/core';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { ActivatedRoute, Router, RouterLink } from '@angular/router';
import { AutofocusDirective } from '../../directives/autofocus.directive';
import { AuthStateService } from '../../store/auth-state.service';

@Component({
  selector: 'app-login-page',
  standalone: true,
  imports: [ReactiveFormsModule, RouterLink, AutofocusDirective],
  template: `
    <section class="mx-auto grid min-h-[calc(100dvh-4.5rem)] max-w-7xl place-items-center px-4 py-8 sm:px-6 lg:px-8">
      <div class="w-full max-w-md rounded-lg border border-slate-200 bg-white p-6 shadow-sm">
        <p class="text-sm font-semibold uppercase text-teal-700">Account</p>
        <h1 class="mt-2 text-3xl font-bold text-slate-950">Login</h1>

        <div class="mt-5 grid grid-cols-2 gap-2">
          <button
            type="button"
            class="h-10 rounded-lg border border-slate-200 text-sm font-semibold text-slate-700 hover:bg-slate-100"
            (click)="fillDemo('customer')"
          >
            Customer
          </button>
          <button
            type="button"
            class="h-10 rounded-lg border border-slate-200 text-sm font-semibold text-slate-700 hover:bg-slate-100"
            (click)="fillDemo('admin')"
          >
            Admin
          </button>
        </div>

        <form class="mt-5 space-y-4" [formGroup]="form" (ngSubmit)="submit()">
          <label class="block">
            <span class="text-sm font-semibold text-slate-700">Email</span>
            <input
              appAutofocus
              type="email"
              class="mt-2 h-11 w-full rounded-lg border border-slate-200 px-3 text-sm outline-none focus:border-teal-700 focus:ring-2 focus:ring-teal-100"
              formControlName="email"
            />
          </label>
          <label class="block">
            <span class="text-sm font-semibold text-slate-700">Password</span>
            <input
              type="password"
              class="mt-2 h-11 w-full rounded-lg border border-slate-200 px-3 text-sm outline-none focus:border-teal-700 focus:ring-2 focus:ring-teal-100"
              formControlName="password"
            />
          </label>

          @if (error()) {
            <p class="rounded-lg bg-red-50 px-3 py-2 text-sm font-medium text-red-700">{{ error() }}</p>
          }

          <button
            type="submit"
            class="h-11 w-full rounded-lg bg-teal-700 px-5 text-sm font-semibold text-white hover:bg-teal-800 disabled:bg-slate-300"
            [disabled]="form.invalid || loading()"
          >
            Login
          </button>
        </form>

        <p class="mt-5 text-center text-sm text-slate-600">
          New here?
          <a routerLink="/signup" class="font-semibold text-teal-700 hover:text-teal-900">Create an account</a>
        </p>
      </div>
    </section>
  `,
})
export class LoginPageComponent implements OnInit {
  private readonly fb = inject(FormBuilder);
  private readonly authState = inject(AuthStateService);
  private readonly router = inject(Router);
  private readonly route = inject(ActivatedRoute);
  readonly loading = signal(false);
  readonly error = signal<string | null>(null);
  private returnUrl = '/';
  readonly form = this.fb.nonNullable.group({
    email: ['', [Validators.required, Validators.email]],
    password: ['', Validators.required],
  });

  ngOnInit(): void {
    this.returnUrl = this.route.snapshot.queryParamMap.get('returnUrl') ?? '/';
  }

  submit(): void {
    if (this.form.invalid) {
      this.form.markAllAsTouched();
      return;
    }

    this.loading.set(true);
    this.error.set(null);
    this.authState.login(this.form.getRawValue()).subscribe({
      next: () => void this.router.navigateByUrl(this.returnUrl),
      error: (error: Error) => {
        this.error.set(error.message);
        this.loading.set(false);
      },
      complete: () => this.loading.set(false),
    });
  }

  fillDemo(type: 'admin' | 'customer'): void {
    this.form.patchValue(
      type === 'admin'
        ? { email: 'admin@starlfinx.com', password: 'Admin@1234' }
        : { email: 'customer@starlfinx.com', password: 'Customer@1234' },
    );
  }
}

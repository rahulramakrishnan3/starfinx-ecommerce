import { Component, inject, signal } from '@angular/core';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { Router, RouterLink } from '@angular/router';
import { AutofocusDirective } from '../../directives/autofocus.directive';
import { AuthStateService } from '../../store/auth-state.service';
import { matchFieldsValidator, passwordStrengthValidator } from '../../utils/validators';

@Component({
  selector: 'app-signup-page',
  standalone: true,
  imports: [ReactiveFormsModule, RouterLink, AutofocusDirective],
  template: `
    <section class="mx-auto grid min-h-[calc(100dvh-4.5rem)] max-w-7xl place-items-center px-4 py-8 sm:px-6 lg:px-8">
      <div class="w-full max-w-md rounded-lg border border-slate-200 bg-white p-6 shadow-sm">
        <p class="text-sm font-semibold uppercase text-teal-700">Account</p>
        <h1 class="mt-2 text-3xl font-bold text-slate-950">Create account</h1>

        <form class="mt-6 space-y-4" [formGroup]="form" (ngSubmit)="submit()">
          <label class="block">
            <span class="text-sm font-semibold text-slate-700">Name</span>
            <input
              appAutofocus
              type="text"
              class="mt-2 h-11 w-full rounded-lg border border-slate-200 px-3 text-sm outline-none focus:border-teal-700 focus:ring-2 focus:ring-teal-100"
              formControlName="name"
            />
          </label>
          <label class="block">
            <span class="text-sm font-semibold text-slate-700">Email</span>
            <input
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
          <label class="block">
            <span class="text-sm font-semibold text-slate-700">Confirm Password</span>
            <input
              type="password"
              class="mt-2 h-11 w-full rounded-lg border border-slate-200 px-3 text-sm outline-none focus:border-teal-700 focus:ring-2 focus:ring-teal-100"
              formControlName="confirmPassword"
            />
          </label>

          @if (form.controls.password.touched && form.controls.password.hasError('passwordStrength')) {
            <p class="rounded-lg bg-amber-50 px-3 py-2 text-sm font-medium text-amber-800">
              Use 8+ characters with uppercase, lowercase, number, and symbol.
            </p>
          }
          @if (form.touched && form.hasError('fieldsMismatch')) {
            <p class="rounded-lg bg-red-50 px-3 py-2 text-sm font-medium text-red-700">Passwords must match.</p>
          }
          @if (error()) {
            <p class="rounded-lg bg-red-50 px-3 py-2 text-sm font-medium text-red-700">{{ error() }}</p>
          }

          <button
            type="submit"
            class="h-11 w-full rounded-lg bg-teal-700 px-5 text-sm font-semibold text-white hover:bg-teal-800 disabled:bg-slate-300"
            [disabled]="form.invalid || loading()"
          >
            Signup
          </button>
        </form>

        <p class="mt-5 text-center text-sm text-slate-600">
          Already have an account?
          <a routerLink="/login" class="font-semibold text-teal-700 hover:text-teal-900">Login</a>
        </p>
      </div>
    </section>
  `,
})
export class SignupPageComponent {
  private readonly fb = inject(FormBuilder);
  private readonly authState = inject(AuthStateService);
  private readonly router = inject(Router);
  readonly loading = signal(false);
  readonly error = signal<string | null>(null);
  readonly form = this.fb.nonNullable.group(
    {
      name: ['', [Validators.required, Validators.minLength(2)]],
      email: ['', [Validators.required, Validators.email]],
      password: ['', [Validators.required, passwordStrengthValidator()]],
      confirmPassword: ['', Validators.required],
    },
    { validators: [matchFieldsValidator('password', 'confirmPassword')] },
  );

  submit(): void {
    if (this.form.invalid) {
      this.form.markAllAsTouched();
      return;
    }

    const { confirmPassword: _confirmPassword, ...payload } = this.form.getRawValue();
    this.loading.set(true);
    this.error.set(null);
    this.authState.signup(payload).subscribe({
      next: () => void this.router.navigate(['/']),
      error: (error: Error) => {
        this.error.set(error.message);
        this.loading.set(false);
      },
      complete: () => this.loading.set(false),
    });
  }
}

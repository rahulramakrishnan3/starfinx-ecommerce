import { Component } from '@angular/core';
import { RouterLink } from '@angular/router';

@Component({
  selector: 'app-not-found-page',
  standalone: true,
  imports: [RouterLink],
  template: `
    <section class="mx-auto grid min-h-[calc(100dvh-4.5rem)] max-w-7xl place-items-center px-4 py-8 text-center sm:px-6 lg:px-8">
      <div class="rounded-lg border border-dashed border-slate-300 bg-white p-10">
        <p class="text-sm font-semibold uppercase text-teal-700">404</p>
        <h1 class="mt-2 text-3xl font-bold text-slate-950">Page not found</h1>
        <p class="mt-3 text-sm text-slate-600">The page you are looking for is not available.</p>
        <a
          routerLink="/"
          class="mt-6 inline-flex h-11 items-center justify-center rounded-lg bg-teal-700 px-5 text-sm font-semibold text-white hover:bg-teal-800"
        >
          Go Home
        </a>
      </div>
    </section>
  `,
})
export class NotFoundPageComponent {}

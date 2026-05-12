import { Component, Input } from '@angular/core';

@Component({
  selector: 'app-loading-state',
  standalone: true,
  template: `
    <div class="grid min-h-64 place-items-center rounded-lg border border-dashed border-slate-300 bg-white p-8 text-center">
      <div>
        <div class="mx-auto size-10 animate-spin rounded-full border-4 border-slate-200 border-t-teal-700"></div>
        <p class="mt-4 text-sm font-medium text-slate-600">{{ label }}</p>
      </div>
    </div>
  `,
})
export class LoadingStateComponent {
  @Input() label = 'Loading';
}

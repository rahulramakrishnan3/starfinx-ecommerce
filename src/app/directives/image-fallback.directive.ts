import { Directive, HostListener, Input } from '@angular/core';

const FALLBACK_IMAGE =
  'data:image/svg+xml,%3Csvg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 640 480"%3E%3Crect width="640" height="480" fill="%23f1f5f9"/%3E%3Cpath d="M152 334 262 224l74 74 42-42 110 110H152z" fill="%2394a3b8"/%3E%3Ccircle cx="430" cy="160" r="42" fill="%23cbd5e1"/%3E%3C/svg%3E';

@Directive({
  selector: 'img[appImageFallback]',
  standalone: true,
})
export class ImageFallbackDirective {
  @Input('appImageFallback') fallbackSrc = FALLBACK_IMAGE;

  @HostListener('error', ['$event'])
  onImageError(event: Event): void {
    const image = event.target as HTMLImageElement;
    if (image.src !== this.fallbackSrc) {
      image.src = this.fallbackSrc;
    }
  }
}

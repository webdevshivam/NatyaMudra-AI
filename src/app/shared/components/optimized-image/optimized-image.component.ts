import { ChangeDetectionStrategy, Component, Input } from '@angular/core';

@Component({
  selector: 'app-optimized-image',
  standalone: false,
  templateUrl: './optimized-image.component.html',
  styleUrl: './optimized-image.component.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class OptimizedImageComponent {
  @Input({ required: true }) src = '';
  @Input({ required: true }) alt = '';
  @Input() width = 960;
  @Input() height = 640;
  @Input() aspectRatio = '3 / 2';
  @Input() loading: 'eager' | 'lazy' = 'lazy';
  @Input() fetchPriority: 'high' | 'low' | 'auto' = 'auto';

  protected isLoaded = false;
  protected hasError = false;

  protected handleLoad(): void {
    this.isLoaded = true;
  }

  protected handleError(): void {
    this.hasError = true;
    this.isLoaded = true;
  }
}

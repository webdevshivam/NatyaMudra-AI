import { ChangeDetectionStrategy, Component } from '@angular/core';

@Component({
  selector: 'app-recognition-page',
  standalone: false,
  templateUrl: './recognition-page.component.html',
  styleUrl: './recognition-page.component.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class RecognitionPageComponent {
  protected activeMode: 'webcam' | 'photo' = 'webcam';

  protected readonly pipelineSteps = [
    'Camera / Photo Input',
    'MediaPipe Hand Landmark Extraction',
    '21-Point Skeleton Graph Analysis',
    'Geometric Mudra Recognition Engine',
    'Bharatanatyam Mudra Classification & Feedback',
  ];

  protected selectMode(mode: 'webcam' | 'photo'): void {
    this.activeMode = mode;
  }
}

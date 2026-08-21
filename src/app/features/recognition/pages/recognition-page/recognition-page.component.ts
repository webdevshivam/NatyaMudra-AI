import { ChangeDetectionStrategy, Component } from '@angular/core';

@Component({
  selector: 'app-recognition-page',
  standalone: false,
  templateUrl: './recognition-page.component.html',
  styleUrl: './recognition-page.component.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class RecognitionPageComponent {
  protected readonly pipelineSteps = [
    'Camera Service',
    'MediaPipe Service',
    'Hand Landmarks',
    'Mudra Recognition Service',
    'Recognition Result',
  ];
}

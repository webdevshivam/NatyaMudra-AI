import {
  ChangeDetectionStrategy,
  ChangeDetectorRef,
  Component,
  ElementRef,
  ViewChild,
  inject,
} from '@angular/core';

import { DetectedHand } from '../../models/hand-landmark.model';
import { MudraPrediction } from '../../models/mudra-prediction.model';
import { MediaPipeService } from '../../services/media-pipe.service';
import { MudraRecognitionService } from '../../services/mudra-recognition.service';

export interface SampleMudraImage {
  readonly label: string;
  readonly url: string;
}

@Component({
  selector: 'app-photo-mudra-analysis',
  standalone: false,
  templateUrl: './photo-mudra-analysis.component.html',
  styleUrl: './photo-mudra-analysis.component.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class PhotoMudraAnalysisComponent {
  @ViewChild('imageElement') private readonly imageElementRef?: ElementRef<HTMLImageElement>;
  @ViewChild('canvasElement') private readonly canvasElementRef?: ElementRef<HTMLCanvasElement>;
  @ViewChild('fileInput') private readonly fileInputRef?: ElementRef<HTMLInputElement>;

  private readonly mediaPipeService = inject(MediaPipeService);
  private readonly mudraRecognitionService = inject(MudraRecognitionService);
  private readonly cdr = inject(ChangeDetectorRef);

  protected isAnalyzing = false;
  protected errorMessage: string | null = null;
  protected selectedImageUrl: string | null = null;
  protected detectedHands: readonly DetectedHand[] = [];
  protected prediction: MudraPrediction | null = null;
  protected isDragOver = false;

  protected readonly sampleImages: readonly SampleMudraImage[] = [
    {
      label: 'Pataka (Open Hand)',
      url: 'https://commons.wikimedia.org/wiki/Special:FilePath/Bharatanatyam%20Mudra%2012.jpg?width=640',
    },
    {
      label: 'Tripataka (Bent Ring)',
      url: 'https://commons.wikimedia.org/wiki/Special:FilePath/Bharatanatyam%20Mudra%2014.jpg?width=640',
    },
    {
      label: 'Mushti (Fist)',
      url: 'https://commons.wikimedia.org/wiki/Special:FilePath/Hasthamudra1.JPG?width=640',
    },
    {
      label: 'Mayura (Peacock)',
      url: 'https://commons.wikimedia.org/wiki/Special:FilePath/Hasthamudra10.JPG?width=640',
    },
  ];

  protected onFileSelected(event: Event): void {
    const target = event.target as HTMLInputElement;
    const file = target.files?.[0];
    if (file) {
      this.processFile(file);
    }
  }

  protected onDragOver(event: DragEvent): void {
    event.preventDefault();
    event.stopPropagation();
    this.isDragOver = true;
  }

  protected onDragLeave(event: DragEvent): void {
    event.preventDefault();
    event.stopPropagation();
    this.isDragOver = false;
  }

  protected onDrop(event: DragEvent): void {
    event.preventDefault();
    event.stopPropagation();
    this.isDragOver = false;

    const file = event.dataTransfer?.files?.[0];
    if (file && file.type.startsWith('image/')) {
      this.processFile(file);
    } else {
      this.errorMessage = 'Please upload a valid image file (PNG, JPG, WebP).';
      this.cdr.markForCheck();
    }
  }

  protected selectSample(sample: SampleMudraImage): void {
    this.loadImageFromUrl(sample.url);
  }

  protected triggerFileInput(): void {
    this.fileInputRef?.nativeElement.click();
  }

  protected reset(): void {
    this.selectedImageUrl = null;
    this.detectedHands = [];
    this.prediction = null;
    this.errorMessage = null;
    this.isAnalyzing = false;
    if (this.fileInputRef?.nativeElement) {
      this.fileInputRef.nativeElement.value = '';
    }
    this.cdr.markForCheck();
  }

  private processFile(file: File): void {
    this.errorMessage = null;
    const reader = new FileReader();
    reader.onload = (e) => {
      const url = e.target?.result as string;
      this.loadImageFromUrl(url);
    };
    reader.onerror = () => {
      this.errorMessage = 'Failed to read the image file.';
      this.cdr.markForCheck();
    };
    reader.readAsDataURL(file);
  }

  private loadImageFromUrl(url: string): void {
    this.selectedImageUrl = url;
    this.isAnalyzing = true;
    this.detectedHands = [];
    this.prediction = null;
    this.errorMessage = null;
    this.cdr.markForCheck();

    const img = new Image();
    img.crossOrigin = 'anonymous';
    img.onload = async () => {
      try {
        await this.analyzeImage(img);
      } catch (err) {
        console.error('Image analysis error:', err);
        this.errorMessage = 'Failed to detect hand landmarks in this image.';
      } finally {
        this.isAnalyzing = false;
        this.cdr.markForCheck();
      }
    };
    img.onerror = () => {
      this.errorMessage = 'Unable to load the selected image. Please try another image.';
      this.isAnalyzing = false;
      this.cdr.markForCheck();
    };
    img.src = url;
  }

  private async analyzeImage(imageElement: HTMLImageElement): Promise<void> {
    const canvas = this.canvasElementRef?.nativeElement;
    if (!canvas) {
      return;
    }

    const width = imageElement.naturalWidth || imageElement.width;
    const height = imageElement.naturalHeight || imageElement.height;
    canvas.width = width;
    canvas.height = height;

    const result = await this.mediaPipeService.detectImage(imageElement);
    const canvasCtx = canvas.getContext('2d');

    if (canvasCtx) {
      this.mediaPipeService.renderHandLandmarks(canvasCtx, result, width, height);
    }

    const hands = this.mediaPipeService.extractDetectedHands(result);
    this.detectedHands = hands;

    if (hands.length > 0) {
      this.prediction = this.mudraRecognitionService.predictMultiHandMudras(hands);
    } else {
      this.prediction = null;
      this.errorMessage = 'No hands detected in this photo. Please upload a clear photo of hand gesture.';
    }
  }
}


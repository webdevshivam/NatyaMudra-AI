import {
  AfterViewInit,
  ChangeDetectionStrategy,
  ChangeDetectorRef,
  Component,
  ElementRef,
  NgZone,
  OnDestroy,
  OnInit,
  ViewChild,
  inject,
} from '@angular/core';

import { DetectedHand, HandDetectionState } from '../../models/hand-landmark.model';
import { MudraPrediction } from '../../models/mudra-prediction.model';
import { CameraService } from '../../services/camera.service';
import { MediaPipeService } from '../../services/media-pipe.service';
import { MudraRecognitionService } from '../../services/mudra-recognition.service';

@Component({
  selector: 'app-hand-detection',
  standalone: false,
  templateUrl: './hand-detection.component.html',
  styleUrl: './hand-detection.component.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class HandDetectionComponent implements AfterViewInit, OnDestroy {
  @ViewChild('videoElement') private readonly videoElementRef?: ElementRef<HTMLVideoElement>;
  @ViewChild('canvasElement') private readonly canvasElementRef?: ElementRef<HTMLCanvasElement>;

  private readonly cameraService = inject(CameraService);
  private readonly mediaPipeService = inject(MediaPipeService);
  private readonly mudraRecognitionService = inject(MudraRecognitionService);
  private readonly ngZone = inject(NgZone);
  private readonly cdr = inject(ChangeDetectorRef);

  protected status: HandDetectionState = 'initializing';
  protected statusMessage = 'Camera initializing...';
  protected errorMessage: string | null = null;
  protected isStreaming = false;
  protected isModelLoading = true;
  protected detectedHands: readonly DetectedHand[] = [];
  protected predictedMudra: MudraPrediction | null = null;

  private mediaStream: MediaStream | null = null;
  private animationFrameId: number | null = null;
  private isDestroyed = false;
  private lastTimestamp = -1;

  ngAfterViewInit(): void {
    void this.startDetectionPipeline();
  }

  ngOnDestroy(): void {
    this.isDestroyed = true;
    this.stopDetectionPipeline();
  }

  protected async retry(): Promise<void> {
    this.errorMessage = null;
    this.status = 'initializing';
    this.statusMessage = 'Retrying camera initialization...';
    this.cdr.markForCheck();
    await this.startDetectionPipeline();
  }

  protected async toggleCamera(): Promise<void> {
    if (this.isStreaming) {
      this.stopCamera();
      this.status = 'idle';
      this.statusMessage = 'Camera paused';
    } else {
      this.status = 'initializing';
      this.statusMessage = 'Starting camera...';
      this.cdr.markForCheck();
      await this.startCamera();
      this.startDetectionLoop();
    }
    this.cdr.markForCheck();
  }

  private async startDetectionPipeline(): Promise<void> {
    this.errorMessage = null;
    this.status = 'initializing';
    this.statusMessage = 'Camera initializing...';
    this.cdr.markForCheck();

    try {
      // Step 1: Start camera stream
      await this.startCamera();

      // Step 2: Initialize MediaPipe HandLandmarker in parallel/sequence
      if (!this.mediaPipeService.isReady) {
        this.statusMessage = 'Loading MediaPipe Hand Landmark model...';
        this.cdr.markForCheck();
        await this.mediaPipeService.initialize({ numHands: 2 });
      }

      this.isModelLoading = false;
      this.status = 'active';
      this.statusMessage = 'Camera active';
      this.cdr.markForCheck();

      // Step 3: Start frame processing loop
      this.startDetectionLoop();
    } catch (error: unknown) {
      if (this.isDestroyed) {
        return;
      }

      const formattedError = this.cameraService.formatCameraError(error);
      const isPermissionDenied =
        error instanceof DOMException &&
        (error.name === 'NotAllowedError' || error.name === 'PermissionDeniedError');

      this.status = isPermissionDenied ? 'permission-denied' : 'error';
      this.statusMessage = isPermissionDenied
        ? 'Camera permission denied'
        : 'Detection initialization failed';
      this.errorMessage = formattedError;
      this.isStreaming = false;
      this.isModelLoading = false;
      this.cdr.markForCheck();
    }
  }

  private async startCamera(): Promise<void> {
    const videoElement = this.videoElementRef?.nativeElement;
    if (!videoElement) {
      throw new Error('Video element reference is not available.');
    }

    // Stop existing stream if any
    this.stopCamera();

    const stream = await this.cameraService.requestCameraStream();
    if (this.isDestroyed) {
      this.cameraService.stopCameraStream(stream);
      return;
    }

    this.mediaStream = stream;
    stream.getVideoTracks().forEach((track) => {
      track.onended = () => {
        if (!this.isDestroyed && this.isStreaming) {
          this.ngZone.run(() => {
            this.status = 'error';
            this.statusMessage = 'Camera disconnected or stopped.';
            this.errorMessage = 'Camera stream was closed. Click Retry to reconnect.';
            this.stopCamera();
            this.cdr.markForCheck();
          });
        }
      };
    });

    videoElement.srcObject = stream;

    await new Promise<void>((resolve) => {
      if (videoElement.readyState >= HTMLMediaElement.HAVE_METADATA) {
        resolve();
      } else {
        videoElement.onloadedmetadata = () => resolve();
      }
    });

    await videoElement.play();
    this.isStreaming = true;
    this.syncCanvasDimensions();
  }

  private stopCamera(): void {
    if (this.animationFrameId !== null) {
      cancelAnimationFrame(this.animationFrameId);
      this.animationFrameId = null;
    }

    if (this.mediaStream) {
      this.cameraService.stopCameraStream(this.mediaStream);
      this.mediaStream = null;
    }

    const videoElement = this.videoElementRef?.nativeElement;
    if (videoElement) {
      videoElement.srcObject = null;
    }

    this.isStreaming = false;
  }

  private syncCanvasDimensions(): void {
    const video = this.videoElementRef?.nativeElement;
    const canvas = this.canvasElementRef?.nativeElement;
    if (video && canvas && video.videoWidth > 0 && video.videoHeight > 0) {
      if (canvas.width !== video.videoWidth || canvas.height !== video.videoHeight) {
        canvas.width = video.videoWidth;
        canvas.height = video.videoHeight;
      }
    }
  }

  private startDetectionLoop(): void {
    if (this.animationFrameId !== null) {
      cancelAnimationFrame(this.animationFrameId);
      this.animationFrameId = null;
    }

    // Run detection loop outside Angular zone to maximize performance and avoid 60fps change detection triggers
    this.ngZone.runOutsideAngular(() => {
      const processFrame = () => {
        if (this.isDestroyed || !this.isStreaming) {
          return;
        }

        try {
          const video = this.videoElementRef?.nativeElement;
          const canvas = this.canvasElementRef?.nativeElement;

          if (
            video &&
            canvas &&
            !video.paused &&
            !video.ended &&
            video.readyState >= HTMLMediaElement.HAVE_CURRENT_DATA &&
            video.videoWidth > 0 &&
            video.videoHeight > 0
          ) {
            this.syncCanvasDimensions();

            const now = performance.now();
            // Ensure strictly increasing timestamp for MediaPipe video mode
            const timestamp = now > this.lastTimestamp ? now : this.lastTimestamp + 1;
            this.lastTimestamp = timestamp;

            const detectionResult = this.mediaPipeService.detectForVideo(video, timestamp);
            const canvasCtx = canvas.getContext('2d');

            if (canvasCtx) {
              this.mediaPipeService.renderHandLandmarks(
                canvasCtx,
                detectionResult,
                canvas.width,
                canvas.height,
              );
            }

            const hands = this.mediaPipeService.extractDetectedHands(detectionResult);
            this.updateDetectionState(hands);
          }
        } catch (error) {
          // Log frame warning and keep animation loop running smoothly without crashing
          console.warn('Frame processing recovered from error:', error);
        }

        if (!this.isDestroyed && this.isStreaming) {
          this.animationFrameId = requestAnimationFrame(processFrame);
        }
      };

      this.animationFrameId = requestAnimationFrame(processFrame);
    });
  }

  private updateDetectionState(hands: readonly DetectedHand[]): void {
    const handsCount = hands.length;
    let nextStatus: HandDetectionState;
    let nextMessage: string;

    if (!this.isStreaming) {
      return;
    }

    if (handsCount === 0) {
      nextStatus = 'no-hand';
      nextMessage = 'No hand detected';
    } else {
      nextStatus = 'hand-detected';
      const handDescriptions = hands
        .map((h) => `${h.handedness} Hand (${Math.round(h.score * 100)}%)`)
        .join(', ');
      nextMessage =
        handsCount === 1
          ? `Hand detected: ${handDescriptions}`
          : `${handsCount} Hands detected: ${handDescriptions}`;
    }

    const prediction =
      handsCount > 0 ? this.mudraRecognitionService.predictMultiHandMudras(hands) : null;
    const hasPredictionChanged = this.predictedMudra?.mudraId !== prediction?.mudraId;
    const hasHandCountChanged = this.detectedHands.length !== handsCount;
    const hasStatusChanged = this.status !== nextStatus;

    if (hasStatusChanged || hasHandCountChanged || hasPredictionChanged) {
      this.ngZone.run(() => {
        this.status = nextStatus;
        this.statusMessage = nextMessage;
        this.detectedHands = hands;
        this.predictedMudra = prediction;
        this.cdr.markForCheck();
      });
    } else {
      this.detectedHands = hands;
      this.predictedMudra = prediction;
    }
  }

  private stopDetectionPipeline(): void {
    this.stopCamera();
    this.mediaPipeService.dispose();
  }
}

import { Injectable } from '@angular/core';
import {
  DrawingUtils,
  FilesetResolver,
  HandLandmarker,
  HandLandmarkerResult,
  NormalizedLandmark,
} from '@mediapipe/tasks-vision';

import {
  DetectedHand,
  HAND_CONNECTIONS,
  Handedness,
  HandLandmark,
  HandLandmarkSet,
} from '../models/hand-landmark.model';

export interface MediaPipeInitOptions {
  readonly numHands?: number;
  readonly minHandDetectionConfidence?: number;
  readonly minHandPresenceConfidence?: number;
  readonly minTrackingConfidence?: number;
  readonly wasmPath?: string;
  readonly modelAssetPath?: string;
}

const DEFAULT_WASM_PATH = 'https://cdn.jsdelivr.net/npm/@mediapipe/tasks-vision@1.0.1/wasm';
const DEFAULT_MODEL_PATH =
  'https://storage.googleapis.com/mediapipe-models/hand_landmarker/hand_landmarker/float16/1/hand_landmarker.task';
const MIN_HAND_CONFIDENCE = 0.7;

@Injectable({
  providedIn: 'root',
})
export class MediaPipeService {
  private handLandmarker: HandLandmarker | null = null;
  private isInitializing = false;
  private currentRunningMode: 'VIDEO' | 'IMAGE' = 'VIDEO';

  get isReady(): boolean {
    return this.handLandmarker !== null;
  }

  async initialize(options?: MediaPipeInitOptions): Promise<void> {
    if (this.handLandmarker) {
      return;
    }

    if (this.isInitializing) {
      return;
    }

    this.isInitializing = true;

    try {
      const wasmPath = options?.wasmPath ?? DEFAULT_WASM_PATH;
      const modelAssetPath = options?.modelAssetPath ?? DEFAULT_MODEL_PATH;
      const vision = await FilesetResolver.forVisionTasks(wasmPath);

      const landmarkerOptions = {
        baseOptions: {
          modelAssetPath,
          delegate: 'GPU' as const,
        },
        runningMode: 'VIDEO' as const,
        numHands: options?.numHands ?? 2,
        minHandDetectionConfidence: options?.minHandDetectionConfidence ?? MIN_HAND_CONFIDENCE,
        minHandPresenceConfidence: options?.minHandPresenceConfidence ?? MIN_HAND_CONFIDENCE,
        minTrackingConfidence: options?.minTrackingConfidence ?? MIN_HAND_CONFIDENCE,
      };

      try {
        this.handLandmarker = await HandLandmarker.createFromOptions(vision, landmarkerOptions);
      } catch (gpuError) {
        // Fall back to CPU delegate if GPU delegate is unavailable
        this.handLandmarker = await HandLandmarker.createFromOptions(vision, {
          ...landmarkerOptions,
          baseOptions: {
            modelAssetPath,
            delegate: 'CPU',
          },
        });
      }
      this.currentRunningMode = 'VIDEO';
    } finally {
      this.isInitializing = false;
    }
  }

  async setRunningMode(mode: 'VIDEO' | 'IMAGE'): Promise<void> {
    if (this.currentRunningMode === mode || !this.handLandmarker) {
      this.currentRunningMode = mode;
      return;
    }

    await this.handLandmarker.setOptions({ runningMode: mode });
    this.currentRunningMode = mode;
  }

  detectForVideo(videoElement: HTMLVideoElement, timestamp: number): HandLandmarkerResult | null {
    if (!this.handLandmarker) {
      return null;
    }

    if (this.currentRunningMode !== 'VIDEO') {
      void this.setRunningMode('VIDEO');
      return null;
    }

    if (videoElement.readyState < HTMLMediaElement.HAVE_CURRENT_DATA) {
      return null;
    }

    if (videoElement.videoWidth === 0 || videoElement.videoHeight === 0) {
      return null;
    }

    return this.handLandmarker.detectForVideo(videoElement, timestamp);
  }

  async detectImage(
    imageElement: HTMLImageElement | HTMLCanvasElement,
  ): Promise<HandLandmarkerResult | null> {
    if (!this.handLandmarker) {
      await this.initialize();
    }

    if (!this.handLandmarker) {
      return null;
    }

    await this.setRunningMode('IMAGE');
    return this.handLandmarker.detect(imageElement);
  }

  extractDetectedHands(result: HandLandmarkerResult | null): readonly DetectedHand[] {
    if (!result || !result.landmarks || result.landmarks.length === 0) {
      return [];
    }

    return result.landmarks
      .map((rawLandmarks, index) => {
      const handednessCategory = result.handedness?.[index]?.[0];
      const handednessName = handednessCategory?.categoryName === 'Left' ? 'Left' : 'Right';
      const score = handednessCategory?.score ?? 0;

      const landmarks: HandLandmarkSet = rawLandmarks.map(
        (lm: NormalizedLandmark): HandLandmark => ({
          x: lm.x,
          y: lm.y,
          z: lm.z,
          visibility: lm.visibility,
        }),
      );

      const rawWorldLandmarks = result.worldLandmarks?.[index];
      const worldLandmarks: HandLandmarkSet | undefined = rawWorldLandmarks
        ? rawWorldLandmarks.map((wlm): HandLandmark => ({
            x: wlm.x,
            y: wlm.y,
            z: wlm.z,
            visibility: wlm.visibility,
          }))
        : undefined;

      return {
        index,
        handedness: handednessName as Handedness,
        score,
        landmarks,
        worldLandmarks,
      };
      })
      .filter((hand) => hand.score >= MIN_HAND_CONFIDENCE);
  }

  renderHandLandmarks(
    canvasCtx: CanvasRenderingContext2D,
    result: HandLandmarkerResult | null,
    width: number,
    height: number,
  ): void {
    canvasCtx.save();
    canvasCtx.clearRect(0, 0, width, height);

    if (!result || !result.landmarks || result.landmarks.length === 0) {
      canvasCtx.restore();
      return;
    }

    const drawingUtils = new DrawingUtils(canvasCtx);

    result.landmarks.forEach((landmarks, index) => {
      const handednessCategory = result.handedness?.[index]?.[0];
      if ((handednessCategory?.score ?? 0) < MIN_HAND_CONFIDENCE) {
        return;
      }
      const isLeft = handednessCategory?.categoryName === 'Left';

      // Use vibrant, distinct colors for Left vs Right hand visualization
      const connectorColor = isLeft ? '#00e5ff' : '#ff9100';
      const landmarkColor = isLeft ? '#ffffff' : '#ffd54f';
      const landmarkFill = isLeft ? '#00b0ff' : '#ff6d00';

      // Draw skeleton connectors
      drawingUtils.drawConnectors(landmarks, HandLandmarker.HAND_CONNECTIONS, {
        color: connectorColor,
        lineWidth: 3,
      });

      // Draw landmark points
      drawingUtils.drawLandmarks(landmarks, {
        color: landmarkColor,
        fillColor: landmarkFill,
        lineWidth: 1.5,
        radius: 4,
      });

      // Draw handedness label at wrist (index 0)
      const wrist = landmarks[0];
      if (wrist) {
        const labelX = wrist.x * width;
        const labelY = Math.max(20, wrist.y * height - 12);
        const labelText = `${handednessCategory?.categoryName ?? 'Hand'} (${Math.round((handednessCategory?.score ?? 1) * 100)}%)`;

        canvasCtx.font = '600 12px Inter, sans-serif';
        const textMetrics = canvasCtx.measureText(labelText);
        const padding = 6;
        const textWidth = textMetrics.width;
        const textHeight = 14;

        canvasCtx.fillStyle = 'rgba(15, 23, 42, 0.85)';
        canvasCtx.beginPath();
        canvasCtx.roundRect(
          labelX - padding,
          labelY - textHeight,
          textWidth + padding * 2,
          textHeight + padding,
          4,
        );
        canvasCtx.fill();

        canvasCtx.fillStyle = connectorColor;
        canvasCtx.fillText(labelText, labelX, labelY);
      }
    });

    canvasCtx.restore();
  }

  dispose(): void {
    if (this.handLandmarker) {
      try {
        this.handLandmarker.close();
      } catch {
        // Ignore close errors during disposal
      }
      this.handLandmarker = null;
    }
    this.isInitializing = false;
  }
}

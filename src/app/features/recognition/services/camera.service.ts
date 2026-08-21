import { Injectable } from '@angular/core';

@Injectable({
  providedIn: 'root',
})
export class CameraService {
  isCameraSupported(): boolean {
    return Boolean(navigator.mediaDevices?.getUserMedia);
  }

  getDefaultConstraints(facingMode: VideoFacingModeEnum = 'user'): MediaStreamConstraints {
    return {
      audio: false,
      video: {
        facingMode,
        width: { ideal: 1280, max: 1920 },
        height: { ideal: 720, max: 1080 },
      },
    };
  }

  async requestCameraStream(constraints?: MediaStreamConstraints): Promise<MediaStream> {
    if (!this.isCameraSupported()) {
      throw new Error('Camera access is not supported in this browser.');
    }

    const effectiveConstraints = constraints ?? this.getDefaultConstraints();
    return navigator.mediaDevices.getUserMedia(effectiveConstraints);
  }

  stopCameraStream(stream: MediaStream | null): void {
    if (!stream) {
      return;
    }
    stream.getTracks().forEach((track) => {
      track.stop();
    });
  }

  async getVideoInputDevices(): Promise<readonly MediaDeviceInfo[]> {
    if (!navigator.mediaDevices?.enumerateDevices) {
      return [];
    }

    const devices = await navigator.mediaDevices.enumerateDevices();
    return devices.filter((device) => device.kind === 'videoinput');
  }

  formatCameraError(error: unknown): string {
    if (error instanceof DOMException) {
      switch (error.name) {
        case 'NotAllowedError':
        case 'PermissionDeniedError':
          return 'Camera permission was denied. Please allow camera access in your browser settings to use hand detection.';
        case 'NotFoundError':
        case 'DevicesNotFoundError':
          return 'No camera device found on this system. Please connect a webcam and try again.';
        case 'NotReadableError':
        case 'TrackStartError':
          return 'Camera is already in use by another application. Please close other camera apps and retry.';
        case 'OverconstrainedError':
          return 'Requested camera resolution is not supported by your device.';
        case 'AbortError':
          return 'Camera initialization was aborted.';
        case 'SecurityError':
          return 'Camera access is restricted due to security policies.';
        default:
          return `Camera error: ${error.message || error.name}`;
      }
    }

    if (error instanceof Error) {
      return error.message;
    }

    return 'An unexpected error occurred while accessing the camera.';
  }
}

import { Injectable } from '@angular/core';

@Injectable({
  providedIn: 'root',
})
export class CameraService {
  async requestCameraStream(constraints: MediaStreamConstraints): Promise<MediaStream> {
    if (!navigator.mediaDevices?.getUserMedia) {
      throw new Error('Camera access is not supported in this browser.');
    }

    return navigator.mediaDevices.getUserMedia(constraints);
  }

  stopCameraStream(stream: MediaStream): void {
    stream.getTracks().forEach((track) => track.stop());
  }
}

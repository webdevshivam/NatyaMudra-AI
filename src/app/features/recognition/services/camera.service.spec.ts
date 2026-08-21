import { TestBed } from '@angular/core/testing';

import { CameraService } from './camera.service';

describe('CameraService', () => {
  let service: CameraService;

  beforeEach(() => {
    TestBed.configureTestingModule({
      providers: [CameraService],
    });
    service = TestBed.inject(CameraService);
  });

  it('should be created', () => {
    expect(service).toBeTruthy();
  });

  it('should provide default video constraints', () => {
    const constraints = service.getDefaultConstraints('user');
    expect(constraints.audio).toBeFalse();
    expect(constraints.video).toBeDefined();
    expect((constraints.video as MediaTrackConstraints).facingMode).toBe('user');
  });

  it('should stop all tracks on a media stream', () => {
    const stopSpy1 = jasmine.createSpy('stop1');
    const stopSpy2 = jasmine.createSpy('stop2');
    const mockTrack1 = { stop: stopSpy1 } as unknown as MediaStreamTrack;
    const mockTrack2 = { stop: stopSpy2 } as unknown as MediaStreamTrack;

    const mockStream = {
      getTracks: () => [mockTrack1, mockTrack2],
    } as MediaStream;

    service.stopCameraStream(mockStream);
    expect(stopSpy1).toHaveBeenCalledTimes(1);
    expect(stopSpy2).toHaveBeenCalledTimes(1);
  });

  it('should handle null media stream gracefully during stop', () => {
    expect(() => service.stopCameraStream(null)).not.toThrow();
  });

  it('should format NotAllowedError accurately', () => {
    const error = new DOMException('Permission denied', 'NotAllowedError');
    const message = service.formatCameraError(error);
    expect(message).toContain('Camera permission was denied');
  });

  it('should format NotFoundError accurately', () => {
    const error = new DOMException('No device found', 'NotFoundError');
    const message = service.formatCameraError(error);
    expect(message).toContain('No camera device found');
  });

  it('should format generic Error objects', () => {
    const error = new Error('Custom camera failure');
    const message = service.formatCameraError(error);
    expect(message).toBe('Custom camera failure');
  });
});

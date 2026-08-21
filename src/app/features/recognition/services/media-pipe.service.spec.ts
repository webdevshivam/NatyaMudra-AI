import { TestBed } from '@angular/core/testing';
import { HandLandmarkerResult } from '@mediapipe/tasks-vision';

import { MediaPipeService } from './media-pipe.service';

describe('MediaPipeService', () => {
  let service: MediaPipeService;

  beforeEach(() => {
    TestBed.configureTestingModule({
      providers: [MediaPipeService],
    });
    service = TestBed.inject(MediaPipeService);
  });

  afterEach(() => {
    service.dispose();
  });

  it('should be created', () => {
    expect(service).toBeTruthy();
  });

  it('should report isReady as false initially', () => {
    expect(service.isReady).toBeFalse();
  });

  it('should return empty detected hands array for null or empty result', () => {
    expect(service.extractDetectedHands(null)).toEqual([]);
    expect(
      service.extractDetectedHands({
        landmarks: [],
        worldLandmarks: [],
        handedness: [],
        handednesses: [],
      }),
    ).toEqual([]);
  });

  it('should extract structured detected hands with landmarks and handedness', () => {
    const mockLandmarkerResult: HandLandmarkerResult = {
      landmarks: [
        [
          { x: 0.5, y: 0.5, z: 0.1, visibility: 0.9 },
          { x: 0.6, y: 0.6, z: 0.2, visibility: 0.8 },
        ],
      ],
      worldLandmarks: [
        [
          { x: 10, y: 12, z: 5, visibility: 0.9 },
          { x: 11, y: 13, z: 6, visibility: 0.8 },
        ],
      ],
      handedness: [[{ index: 0, score: 0.95, categoryName: 'Right', displayName: 'Right' }]],
      handednesses: [[{ index: 0, score: 0.95, categoryName: 'Right', displayName: 'Right' }]],
    };

    const extracted = service.extractDetectedHands(mockLandmarkerResult);
    expect(extracted.length).toBe(1);
    expect(extracted[0].handedness).toBe('Right');
    expect(extracted[0].score).toBe(0.95);
    expect(extracted[0].landmarks.length).toBe(2);
    expect(extracted[0].landmarks[0]).toEqual({
      x: 0.5,
      y: 0.5,
      z: 0.1,
      visibility: 0.9,
    });
    expect(extracted[0].worldLandmarks?.length).toBe(2);
  });

  it('should ignore low-confidence hand candidates', () => {
    const lowConfidenceResult: HandLandmarkerResult = {
      landmarks: [[{ x: 0.5, y: 0.5, z: 0.1, visibility: 0.1 }]],
      worldLandmarks: [[]],
      handedness: [[{ index: 0, score: 0.69, categoryName: 'Right', displayName: 'Right' }]],
      handednesses: [[{ index: 0, score: 0.69, categoryName: 'Right', displayName: 'Right' }]],
    };

    expect(service.extractDetectedHands(lowConfidenceResult)).toEqual([]);
  });

  it('should clean up resources gracefully on dispose', () => {
    service.dispose();
    expect(service.isReady).toBeFalse();
  });
});

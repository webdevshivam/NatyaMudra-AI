import { TestBed } from '@angular/core/testing';

import { HandLandmark } from '../models/hand-landmark.model';
import { MudraRecognitionService } from './mudra-recognition.service';

describe('MudraRecognitionService', () => {
  let service: MudraRecognitionService;

  beforeEach(() => {
    TestBed.configureTestingModule({
      providers: [MudraRecognitionService],
    });
    service = TestBed.inject(MudraRecognitionService);
  });

  it('should be created', () => {
    expect(service).toBeTruthy();
  });

  it('should return null for empty landmarks', () => {
    expect(service.predictMudra([])).toBeNull();
  });

  it('should classify Pataka Mudra when all fingers are extended flat', () => {
    // Construct mock 21 landmarks for an open flat palm (Pataka)
    const mockLandmarks: HandLandmark[] = Array.from({ length: 21 }, (_, i) => ({
      x: 0.5,
      y: 0.8 - (i % 4) * 0.15,
      z: 0,
      visibility: 1,
    }));
    // Set wrist at (0.5, 0.9)
    mockLandmarks[0] = { x: 0.5, y: 0.9, z: 0 };
    // Set MCPs at y = 0.65
    mockLandmarks[5] = { x: 0.4, y: 0.65, z: 0 };
    mockLandmarks[9] = { x: 0.5, y: 0.65, z: 0 };
    mockLandmarks[13] = { x: 0.6, y: 0.65, z: 0 };
    mockLandmarks[17] = { x: 0.7, y: 0.65, z: 0 };
    // Set PIPs at y = 0.45
    mockLandmarks[6] = { x: 0.4, y: 0.45, z: 0 };
    mockLandmarks[10] = { x: 0.5, y: 0.45, z: 0 };
    mockLandmarks[14] = { x: 0.6, y: 0.45, z: 0 };
    mockLandmarks[18] = { x: 0.7, y: 0.45, z: 0 };
    // Set Tips at y = 0.2 (extended far from wrist)
    mockLandmarks[4] = { x: 0.3, y: 0.4, z: 0 };
    mockLandmarks[8] = { x: 0.4, y: 0.2, z: 0 };
    mockLandmarks[12] = { x: 0.5, y: 0.18, z: 0 };
    mockLandmarks[16] = { x: 0.58, y: 0.2, z: 0 };
    mockLandmarks[20] = { x: 0.68, y: 0.24, z: 0 };

    const prediction = service.predictMudra(mockLandmarks);
    expect(prediction).toBeTruthy();
    expect(prediction?.mudraId).toBe('pataka');
    expect(prediction?.displayName).toContain('Pataka');
  });

  it('should classify Mushti Mudra when fingers are curled into a fist', () => {
    const mockLandmarks: HandLandmark[] = Array.from({ length: 21 }, () => ({
      x: 0.5,
      y: 0.5,
      z: 0,
      visibility: 1,
    }));
    mockLandmarks[0] = { x: 0.5, y: 0.9, z: 0 }; // Wrist
    // MCPs
    mockLandmarks[5] = { x: 0.4, y: 0.6, z: 0 };
    mockLandmarks[9] = { x: 0.5, y: 0.6, z: 0 };
    mockLandmarks[13] = { x: 0.6, y: 0.6, z: 0 };
    mockLandmarks[17] = { x: 0.7, y: 0.6, z: 0 };
    // PIPs
    mockLandmarks[6] = { x: 0.4, y: 0.5, z: 0 };
    mockLandmarks[10] = { x: 0.5, y: 0.5, z: 0 };
    mockLandmarks[14] = { x: 0.6, y: 0.5, z: 0 };
    mockLandmarks[18] = { x: 0.7, y: 0.5, z: 0 };
    // Tips (curled back down near MCPs)
    mockLandmarks[4] = { x: 0.42, y: 0.55, z: 0 };
    mockLandmarks[8] = { x: 0.4, y: 0.62, z: 0 };
    mockLandmarks[12] = { x: 0.5, y: 0.62, z: 0 };
    mockLandmarks[16] = { x: 0.6, y: 0.62, z: 0 };
    mockLandmarks[20] = { x: 0.7, y: 0.62, z: 0 };

    const prediction = service.predictMudra(mockLandmarks);
    expect(prediction).toBeTruthy();
    expect(prediction?.mudraId).toBe('mushti');
  });
});


import { Injectable } from '@angular/core';

import { HandLandmarkSet } from '../models/hand-landmark.model';

@Injectable({
  providedIn: 'root',
})
export class MediaPipeService {
  extractHandLandmarks(): readonly HandLandmarkSet[] {
    return [];
  }
}

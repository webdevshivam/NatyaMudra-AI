import { Injectable } from '@angular/core';

import { HandLandmarkSet } from '../models/hand-landmark.model';
import { MudraPrediction } from '../models/mudra-prediction.model';

@Injectable({
  providedIn: 'root',
})
export class MudraRecognitionService {
  predictMudra(_landmarks: HandLandmarkSet): MudraPrediction | null {
    return null;
  }
}

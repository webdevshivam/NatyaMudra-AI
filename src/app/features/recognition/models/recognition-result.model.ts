import { HandLandmarkSet } from './hand-landmark.model';
import { MudraPrediction } from './mudra-prediction.model';

export interface RecognitionResult {
  readonly landmarks: HandLandmarkSet;
  readonly prediction: MudraPrediction | null;
  readonly timestamp: number;
}

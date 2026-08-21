export interface HandLandmark {
  readonly x: number;
  readonly y: number;
  readonly z?: number;
  readonly visibility?: number;
}

export type HandLandmarkSet = readonly HandLandmark[];

import { Injectable } from '@angular/core';

import { DetectedHand, HandLandmark, HandLandmarkSet } from '../models/hand-landmark.model';
import { MudraPrediction } from '../models/mudra-prediction.model';

interface MudraMetadata {
  readonly id: string;
  readonly name: string;
  readonly displayName: string;
  readonly category: 'Asamyuta' | 'Samyuta';
  readonly description: string;
  readonly imageUrl: string;
}

const MUDRA_METADATA: Record<string, MudraMetadata> = {
  pataka: {
    id: 'pataka',
    name: 'Pataka',
    displayName: 'Pataka Mudra',
    category: 'Asamyuta',
    description:
      'A foundational single-hand mudra with the palm open, all five fingers extended straight, and fingers held closely together. Represents clouds, forest, night, river, or blessing.',
    imageUrl:
      'https://commons.wikimedia.org/wiki/Special:FilePath/Bharatanatyam%20Mudra%2012.jpg?width=640',
  },
  tripataka: {
    id: 'tripataka',
    name: 'Tripataka',
    displayName: 'Tripataka Mudra',
    category: 'Asamyuta',
    description:
      'Related to Pataka, where the ring finger is bent downwards at the middle joint while index, middle, and pinky fingers remain extended. Represents a crown, tree, arrow, or thunderbolt.',
    imageUrl:
      'https://commons.wikimedia.org/wiki/Special:FilePath/Bharatanatyam%20Mudra%2014.jpg?width=640',
  },
  mushti: {
    id: 'mushti',
    name: 'Mushti',
    displayName: 'Mushti Mudra',
    category: 'Asamyuta',
    description:
      'A single-hand mudra formed as a firm closed fist with the thumb folded across the fingers. Represents strength, steadfastness, grasping, or conflict.',
    imageUrl: 'https://commons.wikimedia.org/wiki/Special:FilePath/Hasthamudra1.JPG?width=640',
  },
  mayura: {
    id: 'mayura',
    name: 'Mayura',
    displayName: 'Mayura Mudra',
    category: 'Asamyuta',
    description:
      'Formed by bringing the tip of the ring finger and thumb together to touch, while the index, middle, and pinky fingers are extended straight like a peacock crest.',
    imageUrl: 'https://commons.wikimedia.org/wiki/Special:FilePath/Hasthamudra10.JPG?width=640',
  },
  anjali: {
    id: 'anjali',
    name: 'Anjali',
    displayName: 'Anjali Mudra',
    category: 'Samyuta',
    description:
      'A double-hand (Samyuta) gesture where both open palms are joined together facing each other in reverent salutation (Namaskaram / Pranam).',
    imageUrl:
      'https://commons.wikimedia.org/wiki/Special:FilePath/Bharatanatyam%20Mudra%2002.jpg?width=640',
  },
};

@Injectable({
  providedIn: 'root',
})
export class MudraRecognitionService {
  predictMudra(landmarks: HandLandmarkSet): MudraPrediction | null {
    if (!landmarks || landmarks.length < 21) {
      return null;
    }

    return this.classifySingleHand(landmarks);
  }

  predictMultiHandMudras(hands: readonly DetectedHand[]): MudraPrediction | null {
    if (!hands || hands.length === 0) {
      return null;
    }

    // Check for Two-Hand (Samyuta) Mudras first
    if (hands.length >= 2) {
      const samyutaResult = this.classifyTwoHands(hands[0].landmarks, hands[1].landmarks);
      if (samyutaResult && samyutaResult.confidence >= 0.65) {
        return samyutaResult;
      }
    }

    // Otherwise classify the primary detected hand
    return this.classifySingleHand(hands[0].landmarks);
  }

  private classifySingleHand(landmarks: HandLandmarkSet): MudraPrediction | null {
    const wrist = landmarks[0];
    const palmSize = this.dist(wrist, landmarks[9]); // Wrist to Middle MCP

    if (palmSize <= 0.001) {
      return null;
    }

    // Finger extension flags
    const indexExtended = this.isExtended(landmarks[8], landmarks[6], landmarks[5], wrist);
    const middleExtended = this.isExtended(landmarks[12], landmarks[10], landmarks[9], wrist);
    const ringExtended = this.isExtended(landmarks[16], landmarks[14], landmarks[13], wrist);
    const pinkyExtended = this.isExtended(landmarks[20], landmarks[18], landmarks[17], wrist);

    // Finger curl flags
    const indexCurled = this.isCurled(landmarks[8], landmarks[6], landmarks[5], wrist);
    const middleCurled = this.isCurled(landmarks[12], landmarks[10], landmarks[9], wrist);
    const ringCurled = this.isCurled(landmarks[16], landmarks[14], landmarks[13], wrist);
    const pinkyCurled = this.isCurled(landmarks[20], landmarks[18], landmarks[17], wrist);

    // Thumb-to-ring distance (for Mayura)
    const thumbRingDist = this.dist(landmarks[4], landmarks[16]);
    const thumbRingProximity = thumbRingDist / palmSize;

    // 1. Check MAYURA MUDRA (Thumb tip touches Ring finger tip, index/middle/pinky extended)
    if (thumbRingProximity < 0.35 && indexExtended && middleExtended && pinkyExtended) {
      const confidence = Math.min(0.96, Math.max(0.72, 1 - thumbRingProximity * 1.5));
      return this.buildPrediction('mayura', confidence);
    }

    // 2. Check TRIPATAKA MUDRA (Index, Middle, Pinky extended; Ring finger bent down)
    if (indexExtended && middleExtended && pinkyExtended && (ringCurled || !ringExtended)) {
      const ringTipToMiddleTip = this.dist(landmarks[16], landmarks[12]) / palmSize;
      const confidence = Math.min(0.95, Math.max(0.75, 0.7 + ringTipToMiddleTip * 0.25));
      return this.buildPrediction('tripataka', confidence);
    }

    // 3. Check MUSHTI MUDRA (All 4 fingers curled into a fist)
    if (indexCurled && middleCurled && ringCurled && pinkyCurled) {
      const thumbOverFingers = this.dist(landmarks[4], landmarks[6]) < palmSize * 0.75;
      const confidence = thumbOverFingers ? 0.94 : 0.82;
      return this.buildPrediction('mushti', confidence);
    }

    // 4. Check PATAKA MUDRA (All 5 fingers extended straight together)
    if (indexExtended && middleExtended && ringExtended && pinkyExtended) {
      // Check inter-finger gap (fingers held close in Pataka)
      const fingerGapIndexMiddle = this.dist(landmarks[8], landmarks[12]) / palmSize;
      const fingerGapMiddleRing = this.dist(landmarks[12], landmarks[16]) / palmSize;
      const fingerGapRingPinky = this.dist(landmarks[16], landmarks[20]) / palmSize;
      const avgGap = (fingerGapIndexMiddle + fingerGapMiddleRing + fingerGapRingPinky) / 3;

      const confidence = avgGap < 0.45 ? 0.95 : 0.82;
      return this.buildPrediction('pataka', confidence);
    }

    // 5. Partial / General Hand Pose fallback
    if (indexExtended || middleExtended || ringExtended || pinkyExtended) {
      return {
        mudraId: 'open-gesture',
        label: 'Open Hand Gesture',
        displayName: 'Open Hand Gesture',
        confidence: 0.65,
        category: 'Unknown',
        description:
          'Hand detected with varied finger positions. Adjust posture towards a classical mudra.',
      };
    }

    return null;
  }

  private classifyTwoHands(hand1: HandLandmarkSet, hand2: HandLandmarkSet): MudraPrediction | null {
    if (!hand1 || !hand2 || hand1.length < 21 || hand2.length < 21) {
      return null;
    }

    const wrist1 = hand1[0];
    const wrist2 = hand2[0];
    const wristDistance = this.dist(wrist1, wrist2);

    const indexTip1 = hand1[8];
    const indexTip2 = hand2[8];
    const indexTipDistance = this.dist(indexTip1, indexTip2);

    // Anjali: Wrists close, Index fingertips close, both palms upright facing each other
    if (wristDistance < 0.45 && indexTipDistance < 0.35) {
      const confidence = Math.min(
        0.96,
        Math.max(0.75, 1 - (wristDistance + indexTipDistance) * 0.8),
      );
      return this.buildPrediction('anjali', confidence);
    }

    return null;
  }

  private isExtended(
    tip: HandLandmark,
    pip: HandLandmark,
    mcp: HandLandmark,
    wrist: HandLandmark,
  ): boolean {
    const tipToWrist = this.dist(tip, wrist);
    const pipToWrist = this.dist(pip, wrist);
    const mcpToWrist = this.dist(mcp, wrist);

    return tipToWrist > pipToWrist && pipToWrist > mcpToWrist;
  }

  private isCurled(
    tip: HandLandmark,
    pip: HandLandmark,
    mcp: HandLandmark,
    wrist: HandLandmark,
  ): boolean {
    const tipToWrist = this.dist(tip, wrist);
    const pipToWrist = this.dist(pip, wrist);
    const tipToMcp = this.dist(tip, mcp);

    return tipToWrist <= pipToWrist || tipToMcp < this.dist(pip, mcp) * 1.2;
  }

  private dist(p1: HandLandmark, p2: HandLandmark): number {
    const dx = p1.x - p2.x;
    const dy = p1.y - p2.y;
    const dz = (p1.z ?? 0) - (p2.z ?? 0);
    return Math.sqrt(dx * dx + dy * dy + dz * dz);
  }

  private buildPrediction(mudraId: string, confidence: number): MudraPrediction {
    const meta = MUDRA_METADATA[mudraId];
    if (!meta) {
      return {
        mudraId,
        label: mudraId.toUpperCase(),
        confidence,
      };
    }

    return {
      mudraId: meta.id,
      label: meta.name,
      displayName: meta.displayName,
      category: meta.category,
      description: meta.description,
      imageUrl: meta.imageUrl,
      confidence,
    };
  }
}

export interface MudraPrediction {
  readonly mudraId: string;
  readonly label: string;
  readonly displayName?: string;
  readonly confidence: number;
  readonly category?: 'Asamyuta' | 'Samyuta' | 'Unknown';
  readonly description?: string;
  readonly imageUrl?: string;
}

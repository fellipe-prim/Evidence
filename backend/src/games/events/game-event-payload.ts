export interface CardTrio {
  suspectCardId: number;
  weaponCardId: number;
  placeCardId: number;
}

export type GameFinishReason = 'solved' | 'last_standing' | 'abandoned';

export interface GameEventPayload {
  value?: number;
  x?: number;
  y?: number;
  place?: string;
  suspectCardId?: number;
  weaponCardId?: number;
  placeCardId?: number;
  isCorrect?: boolean;
  suggesterId?: number;
  cardId?: number | null;
  automatic?: boolean;
  reason?: GameFinishReason;
}

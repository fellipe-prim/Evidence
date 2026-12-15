import type { Card } from "./card.model";
import type { GamePlayer } from "./game.model";

/** Final accusation against the confidential solution (mirrors `accusations`). */
export interface Accusation {
  id: number;
  gameId: number;
  gamePlayerId: number;
  gamePlayer?: GamePlayer;
  turnNumber: number;
  suspectCardId: number;
  suspectCard?: Card;
  weaponCardId: number;
  weaponCard?: Card;
  placeCardId: number;
  placeCard?: Card;
  /** True ends the game with a win; false eliminates the accusing player. */
  isCorrect: boolean;
  createdAt: string;
}

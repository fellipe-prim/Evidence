import type { Card } from "./card.model";
import type { GameStatus, TurnPhase } from "./game.model";

/** Public detective data shown for each player during a match. */
export interface GameStateDetective {
  id: number;
  slug: string;
  name: string;
  color: string;
}

/** Public state of a participant (mirrors the backend `GameStatePlayer`). */
export interface GameStatePlayer {
  id: number;
  userId: number;
  username: string;
  turnOrder: number;
  detective: GameStateDetective;
  /** Place id (`BoardPlace.id` / card slug) when inside a place; null on the street. */
  place: string | null;
  posX: number | null;
  posY: number | null;
  isEliminated: boolean;
}

/** Crime envelope, only revealed once the match is finished. */
export interface GameStateSolution {
  suspect: Card;
  weapon: Card;
  place: Card;
}

/** Match state returned by `GET /api/games/:code/state` and every turn action. */
export interface GameState {
  code: string;
  status: GameStatus;
  turnNumber: number;
  turnPhase: TurnPhase;
  diceValue: number | null;
  currentPlayerId: number | null;
  winnerPlayerId: number | null;
  players: GameStatePlayer[];
  /** The requesting player and their private hand. */
  me: { playerId: number; hand: Card[] };
  solution: GameStateSolution | null;
}

import type { Card } from "./card.model";
import type { GameStatus, TurnPhase } from "./game.model";
import type { ResponseResult } from "./suggestion.model";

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
  hasLeft: boolean;
  isAway: boolean;
  revealedHand: Card[];
  /** Exact number of cards currently held by this player (identities remain private). */
  handCount: number;
}

/** Crime envelope, revealed once the match is finished or to an eliminated player. */
export interface GameStateSolution {
  suspect: Card;
  weapon: Card;
  place: Card;
}

/** One answer to a suggestion; `shownCard` is only sent to the author and the responder. */
export interface GameStateSuggestionResponse {
  playerId: number;
  result: ResponseResult;
  shownCard: Card | null;
}

/** Latest suggestion of the match, with the refutation progress. */
export interface GameStateSuggestion {
  id: number;
  turnNumber: number;
  playerId: number;
  suspect: Card;
  weapon: Card;
  place: Card;
  responses: GameStateSuggestionResponse[];
  /** Player who must choose a card to show; null once answered. */
  pendingPlayerId: number | null;
}

/** Public record of an accusation; a wrong one eliminates its author. */
export interface GameStateAccusation {
  id: number;
  turnNumber: number;
  playerId: number;
  suspect: Card;
  weapon: Card;
  place: Card;
  isCorrect: boolean;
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
  me: { playerId: number; hand: Card[]; seenCards: Card[] };
  lastSuggestion: GameStateSuggestion | null;
  accusations: GameStateAccusation[];
  solution: GameStateSolution | null;
  lastEventId: number;
}

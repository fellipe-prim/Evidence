import type { Card } from "./card.model";
import type { GamePlayer } from "./game.model";

/** Possible outcomes when a player responds to a suggestion. */
export enum ResponseResult {
  Passed = "passed",
  Showed = "showed",
}

/** Individual refutation record in clockwise order (mirrors `suggestion_responses`). */
export interface SuggestionResponse {
  suggestionId: number;
  responseOrder: number;
  responderPlayerId: number;
  responderPlayer?: GamePlayer;
  result: ResponseResult;
  /** Visible only to the suggestion author when `result === Showed`. */
  shownCardId: number | null;
  shownCard?: Card | null;
  createdAt: string;
}

/** Suggestion made by a player while inside a place (mirrors `suggestions`). */
export interface Suggestion {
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
  createdAt: string;
  responses?: SuggestionResponse[];
}

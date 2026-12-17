export enum GameEventType {
  GameStarted = "game_started",
  TurnStarted = "turn_started",
  TurnSkipped = "turn_skipped",
  DiceRolled = "dice_rolled",
  Moved = "moved",
  EnteredPlace = "entered_place",
  SuggestionMade = "suggestion_made",
  RefutationPassed = "refutation_passed",
  CardShown = "card_shown",
  NobodyRefuted = "nobody_refuted",
  AccusationMade = "accusation_made",
  PlayerLeft = "player_left",
  GameFinished = "game_finished",
}

export type GameFinishReason = "solved" | "last_standing" | "abandoned";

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

export interface GameEvent {
  id: number;
  turnNumber: number;
  type: GameEventType;
  actorPlayerId: number | null;
  payload: GameEventPayload;
  createdAt: string;
}

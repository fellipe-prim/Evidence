import type { Card } from "./card.model";
import type { User } from "./user.model";

/** Lifecycle states of a match/room (mirrors `game_status`). */
export enum GameStatus {
  Waiting = "waiting",
  InProgress = "in_progress",
  Finished = "finished",
  Cancelled = "cancelled",
}

/** Sequential phases of an active turn (mirrors `turn_phase`). */
export enum TurnPhase {
  Rolling = "rolling",
  Moving = "moving",
  InPlace = "in_place",
  WaitingRefutation = "waiting_refutation",
  Ending = "ending",
}

/** Card belonging to a player's private hand (mirrors `player_hands`). */
export interface PlayerHand {
  gameId: number;
  gamePlayerId: number;
  cardId: number;
  card?: Card;
}

/** State of a participant inside a match (mirrors `game_players`). */
export interface GamePlayer {
  id: number;
  gameId: number;
  userId: number;
  user?: User;
  characterCardId: number;
  characterCard?: Card;
  turnOrder: number;
  /** Set when the pawn is inside a place; null when walking on the street. */
  currentPlaceCardId: number | null;
  currentPlaceCard?: Card | null;
  /** Street grid coordinates; null when the pawn is inside a place. */
  posX: number | null;
  posY: number | null;
  /** Allows making a suggestion in the current place if pulled by another player. */
  wasPulledToPlace: boolean;
  /** True after a wrong final accusation (the player can only refute suggestions). */
  isEliminated: boolean;
  lastSeenAt: string | null;
  joinedAt: string;
  hand?: PlayerHand[];
}

/** Core match/room state (mirrors `games`). */
export interface Game {
  id: number;
  code: string;
  status: GameStatus;
  hostUserId: number;
  hostUser?: User;
  maxPlayers: number;
  currentTurnNumber: number;
  currentTurnPlayerId: number | null;
  currentTurnPlayer?: GamePlayer | null;
  turnPhase: TurnPhase;
  /** Dice roll result (1d6) for the current turn. */
  diceValue: number | null;
  /** Player currently required to respond during `WaitingRefutation`. */
  pendingResponderPlayerId: number | null;
  pendingResponderPlayer?: GamePlayer | null;
  winnerPlayerId: number | null;
  winnerPlayer?: GamePlayer | null;
  createdAt: string;
  startedAt: string | null;
  finishedAt: string | null;
  players?: GamePlayer[];
}

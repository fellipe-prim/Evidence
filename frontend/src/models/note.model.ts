import type { Card } from "./card.model";

/** Deduction marks in a player's notebook (mirrors `note_mark`). */
export enum NoteMark {
  Unknown = "unknown",
  HasCard = "has_card",
  Suspect = "suspect",
}

export interface SavedNote {
  cardId: number;
  mark: NoteMark;
  customNote: string | null;
  updatedAt: string;
}

/** Private player note for a specific card (mirrors `player_notes`). */
export interface PlayerNote {
  gamePlayerId: number;
  cardId: number;
  card?: Card;
  mark: NoteMark;
  customNote: string | null;
  updatedAt: string;
}

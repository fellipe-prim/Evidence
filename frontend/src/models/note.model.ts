import type { Card } from "./card.model";

/** Deduction marks in a player's notebook (mirrors `note_mark`). */
export enum NoteMark {
  Unknown = "unknown",
  HasCard = "has_card",
  Suspect = "suspect",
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

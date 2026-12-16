/** Card categories in the game (mirrors `card_type`). */
export enum CardType {
  Suspect = "suspect",
  Weapon = "weapon",
  Place = "place",
}

/** Catalog card entity (mirrors `cards`). */
export interface Card {
  id: number;
  slug: string;
  name: string;
  type: CardType;
  /** Hex color used to identify the pawn for Suspect cards. */
  color: string | null;
}

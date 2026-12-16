import type { Card } from "./card.model";

/** Detective skin selected by a user in the lobby (separate from suspect cards). */
export interface Detective {
  id: number;
  slug: string;
  name: string;
  description: string;
  /** Pawn color shown on the board and lobby list. */
  color: string;
  /** Skin portrait URL stored under `public/detectives/` (or returned by future CRUD). */
  avatarUrl?: string | null;
  /** Home place card: the pawn starts on the street next to its door. */
  startPlaceCardId: number;
  /** Present in `GET /api/detectives`; not loaded inside the room's players. */
  startPlace?: Card;
  /** Street tile where the pawn is placed when the match starts. */
  startPosX: number;
  startPosY: number;
}

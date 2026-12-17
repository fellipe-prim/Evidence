import type { GameStatus } from "./game.model";

export interface MyGame {
  code: string;
  status: GameStatus;
  playerCount: number;
  detective: { slug: string; name: string; color: string };
  isMyTurn: boolean;
  isEliminated: boolean;
  hasLeft: boolean;
  winnerUsername: string | null;
  iWon: boolean;
  updatedAt: string;
}

import type { GamePlayer } from '../entities/game-player.entity';
import { GameStatus } from '../enums/game-status.enum';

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
  updatedAt: Date;
}

const STATUS_RANK: Partial<Record<GameStatus, number>> = {
  [GameStatus.InProgress]: 0,
  [GameStatus.Waiting]: 1,
  [GameStatus.Finished]: 2,
};

export function toMyGame(me: GamePlayer): MyGame {
  const { game, detective } = me;
  const winner = game.players.find(
    (player) => player.id === game.winnerPlayerId,
  );
  return {
    code: game.code,
    status: game.status,
    playerCount: game.players.length,
    detective: {
      slug: detective.slug,
      name: detective.name,
      color: detective.color,
    },
    isMyTurn:
      game.status === GameStatus.InProgress &&
      game.currentTurnPlayerId === me.id,
    isEliminated: me.isEliminated,
    hasLeft: me.leftAt !== null,
    winnerUsername: winner?.user.username ?? null,
    iWon: game.winnerPlayerId === me.id,
    updatedAt: game.finishedAt ?? game.startedAt ?? game.createdAt,
  };
}

export function compareMyGames(a: MyGame, b: MyGame): number {
  return (
    (STATUS_RANK[a.status] ?? 9) - (STATUS_RANK[b.status] ?? 9) ||
    Number(b.isMyTurn) - Number(a.isMyTurn) ||
    b.updatedAt.getTime() - a.updatedAt.getTime()
  );
}

import type { Detective } from '../../detectives/entities/detective.entity';
import type { Game } from '../entities/game.entity';
import type { GamePlayer } from '../entities/game-player.entity';
import type { GameStatus } from '../enums/game-status.enum';

export interface RoomPlayer {
  id: number;
  userId: number;
  username: string;
  detectiveId: number;
  detective: Detective;
  turnOrder: number;
}

export interface Room {
  code: string;
  status: GameStatus;
  hostUserId: number;
  maxPlayers: number;
  players: RoomPlayer[];
}

export function toRoom(game: Game): Room {
  const players = [...game.players].sort((a, b) => a.turnOrder - b.turnOrder);
  return {
    code: game.code,
    status: game.status,
    hostUserId: game.hostUserId,
    maxPlayers: game.maxPlayers,
    players: players.map(toRoomPlayer),
  };
}

function toRoomPlayer(player: GamePlayer): RoomPlayer {
  return {
    id: player.id,
    userId: player.userId,
    username: player.user.username,
    detectiveId: player.detectiveId,
    detective: player.detective,
    turnOrder: player.turnOrder,
  };
}

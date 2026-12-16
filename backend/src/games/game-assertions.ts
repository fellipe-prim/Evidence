import { ConflictException, ForbiddenException } from '@nestjs/common';
import type { Game } from './entities/game.entity';
import type { GamePlayer } from './entities/game-player.entity';
import { GameStatus } from './enums/game-status.enum';
import type { TurnPhase } from './enums/turn-phase.enum';

export function assertWaiting(game: Game): void {
  if (game.status !== GameStatus.Waiting) {
    throw new ConflictException(
      game.status === GameStatus.InProgress
        ? 'A partida já começou'
        : 'Esta sala não está mais aberta',
    );
  }
}

export function assertInProgress(game: Game): void {
  if (game.status !== GameStatus.InProgress) {
    throw new ConflictException(
      game.status === GameStatus.Waiting
        ? 'A partida ainda não começou'
        : 'A partida já terminou',
    );
  }
}

export function findPlayer<P extends Pick<GamePlayer, 'userId'>>(
  players: readonly P[],
  userId: number,
  message = 'Você não está nesta sala',
): P {
  const player = players.find((item) => item.userId === userId);
  if (!player) throw new ForbiddenException(message);
  return player;
}

export function assertMyTurn(game: Game, player: Pick<GamePlayer, 'id'>): void {
  if (game.currentTurnPlayerId !== player.id) {
    throw new ForbiddenException('Não é a sua vez');
  }
}

export function assertPhase(
  game: Game,
  allowed: readonly TurnPhase[],
  message: string,
): void {
  if (!allowed.includes(game.turnPhase)) {
    throw new ConflictException(message);
  }
}

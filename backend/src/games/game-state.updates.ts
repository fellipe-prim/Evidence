import type { EntityManager } from 'typeorm';
import { Game } from './entities/game.entity';
import type { GamePlayer } from './entities/game-player.entity';
import { GameEventType } from './enums/game-event-type.enum';
import { GameStatus } from './enums/game-status.enum';
import { TurnPhase } from './enums/turn-phase.enum';
import type { GameFinishReason } from './events/game-event-payload';
import { recordEvent } from './events/game-events';
import { nextTurnPlayer } from './turn.rules';

type GameChanges = Partial<
  Pick<
    Game,
    | 'diceValue'
    | 'turnPhase'
    | 'currentTurnPlayerId'
    | 'currentTurnNumber'
    | 'pendingResponderPlayerId'
    | 'status'
    | 'winnerPlayerId'
    | 'finishedAt'
  >
>;

export async function updateGame(
  manager: EntityManager,
  game: Game,
  changes: GameChanges,
): Promise<void> {
  await manager.getRepository(Game).update({ id: game.id }, changes);
  Object.assign(game, changes);
}

export async function passTurn(
  manager: EntityManager,
  game: Game,
  players: readonly GamePlayer[],
  fromPlayerId: number,
): Promise<void> {
  const next = nextTurnPlayer(players, fromPlayerId);
  await updateGame(manager, game, {
    currentTurnPlayerId: next.id,
    currentTurnNumber: game.currentTurnNumber + 1,
    turnPhase: TurnPhase.Rolling,
    diceValue: null,
    pendingResponderPlayerId: null,
  });
  await recordEvent(manager, game, GameEventType.TurnStarted, next.id);
}

export async function finishGame(
  manager: EntityManager,
  game: Game,
  winnerPlayerId: number | null,
  reason: GameFinishReason,
): Promise<void> {
  await updateGame(manager, game, {
    status: GameStatus.Finished,
    winnerPlayerId,
    finishedAt: new Date(),
    diceValue: null,
    pendingResponderPlayerId: null,
  });
  await recordEvent(manager, game, GameEventType.GameFinished, winnerPlayerId, {
    reason,
  });
}

export async function settleIfOneRemains(
  manager: EntityManager,
  game: Game,
  players: readonly GamePlayer[],
): Promise<boolean> {
  const remaining = players.filter((player) => !player.isEliminated);
  if (remaining.length > 1) return false;
  await finishGame(
    manager,
    game,
    remaining[0]?.id ?? null,
    remaining.length === 1 ? 'last_standing' : 'abandoned',
  );
  return true;
}

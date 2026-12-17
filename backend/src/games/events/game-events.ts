import type { EntityManager } from 'typeorm';
import { GameEvent } from '../entities/game-event.entity';
import type { Game } from '../entities/game.entity';
import type { GameEventType } from '../enums/game-event-type.enum';
import type { GameEventPayload } from './game-event-payload';

export async function recordEvent(
  manager: EntityManager,
  game: Pick<Game, 'id' | 'currentTurnNumber'>,
  type: GameEventType,
  actorPlayerId: number | null,
  payload: GameEventPayload = {},
  turnNumber: number = game.currentTurnNumber,
): Promise<void> {
  await manager
    .getRepository(GameEvent)
    .insert({ gameId: game.id, turnNumber, type, actorPlayerId, payload });
}

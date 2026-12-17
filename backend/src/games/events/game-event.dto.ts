import type { GameEvent } from '../entities/game-event.entity';
import { GameEventType } from '../enums/game-event-type.enum';
import type { GameEventPayload } from './game-event-payload';

export interface GameEventDto {
  id: number;
  turnNumber: number;
  type: GameEventType;
  actorPlayerId: number | null;
  payload: GameEventPayload;
  createdAt: Date;
}

export function toGameEventDto(
  event: GameEvent,
  myPlayerId: number,
): GameEventDto {
  return {
    id: event.id,
    turnNumber: event.turnNumber,
    type: event.type,
    actorPlayerId: event.actorPlayerId,
    payload: visiblePayload(event, myPlayerId),
    createdAt: event.createdAt,
  };
}

function visiblePayload(
  event: GameEvent,
  myPlayerId: number,
): GameEventPayload {
  if (event.type !== GameEventType.CardShown) return event.payload;
  const canSee =
    event.actorPlayerId === myPlayerId ||
    event.payload.suggesterId === myPlayerId;
  return canSee ? event.payload : { ...event.payload, cardId: null };
}

import { In, type EntityManager } from 'typeorm';
import type { Game } from '../games/entities/game.entity';
import type { GamePlayer } from '../games/entities/game-player.entity';
import { PlayerHand } from '../games/entities/player-hand.entity';
import { GameEventType } from '../games/enums/game-event-type.enum';
import { TurnPhase } from '../games/enums/turn-phase.enum';
import { recordEvent } from '../games/events/game-events';
import { updateGame } from '../games/game-state.updates';
import { SuggestionResponse } from './entities/suggestion-response.entity';
import { Suggestion } from './entities/suggestion.entity';
import { ResponseResult } from './enums/response-result.enum';
import { planRefutation } from './refutation.rules';

export function suggestionCardIds(suggestion: Suggestion): number[] {
  return [
    suggestion.suspectCardId,
    suggestion.weaponCardId,
    suggestion.placeCardId,
  ];
}

export function findActiveSuggestion(
  manager: EntityManager,
  game: Game,
): Promise<Suggestion> {
  return manager.getRepository(Suggestion).findOneOrFail({
    where: { gameId: game.id, turnNumber: game.currentTurnNumber },
    order: { id: 'DESC' },
  });
}

export async function continueRefutation(
  manager: EntityManager,
  game: Game,
  suggestion: Suggestion,
  players: readonly GamePlayer[],
): Promise<void> {
  const responses = manager.getRepository(SuggestionResponse);
  const answered = await responses.findBy({ suggestionId: suggestion.id });
  const answeredIds = new Set(answered.map((item) => item.responderPlayerId));
  const candidates = players.filter(
    (player) =>
      player.id === suggestion.gamePlayerId ||
      (player.leftAt === null && !answeredIds.has(player.id)),
  );

  const cardIds = suggestionCardIds(suggestion);
  const holdings = await findHoldings(manager, game.id, cardIds);
  const { passedPlayerIds, responderId } = planRefutation(
    candidates,
    suggestion.gamePlayerId,
    holdings,
    cardIds,
  );

  for (const [index, playerId] of passedPlayerIds.entries()) {
    await responses.insert({
      suggestionId: suggestion.id,
      responseOrder: answered.length + index + 1,
      responderPlayerId: playerId,
      result: ResponseResult.Passed,
      shownCardId: null,
    });
    await recordEvent(manager, game, GameEventType.RefutationPassed, playerId, {
      suggesterId: suggestion.gamePlayerId,
    });
  }

  if (responderId === null) {
    await recordEvent(
      manager,
      game,
      GameEventType.NobodyRefuted,
      suggestion.gamePlayerId,
    );
  }

  await updateGame(manager, game, {
    pendingResponderPlayerId: responderId,
    turnPhase:
      responderId === null ? TurnPhase.Ending : TurnPhase.WaitingRefutation,
  });
}

export async function showCard(
  manager: EntityManager,
  game: Game,
  suggestion: Suggestion,
  responderId: number,
  cardId: number,
  automatic = false,
): Promise<void> {
  const responses = manager.getRepository(SuggestionResponse);
  await responses.insert({
    suggestionId: suggestion.id,
    responseOrder:
      (await responses.countBy({ suggestionId: suggestion.id })) + 1,
    responderPlayerId: responderId,
    result: ResponseResult.Showed,
    shownCardId: cardId,
  });
  await recordEvent(manager, game, GameEventType.CardShown, responderId, {
    suggesterId: suggestion.gamePlayerId,
    cardId,
    automatic,
  });
  await updateGame(manager, game, {
    pendingResponderPlayerId: null,
    turnPhase: TurnPhase.Ending,
  });
}

export async function matchingCardIds(
  manager: EntityManager,
  suggestion: Suggestion,
  playerId: number,
): Promise<number[]> {
  const rows = await manager.getRepository(PlayerHand).findBy({
    gamePlayerId: playerId,
    cardId: In(suggestionCardIds(suggestion)),
  });
  return rows.map((row) => row.cardId);
}

async function findHoldings(
  manager: EntityManager,
  gameId: number,
  cardIds: number[],
): Promise<Map<number, Set<number>>> {
  const rows = await manager
    .getRepository(PlayerHand)
    .findBy({ gameId, cardId: In(cardIds) });
  const holdings = new Map<number, Set<number>>();
  for (const row of rows) {
    const cards = holdings.get(row.gamePlayerId) ?? new Set<number>();
    cards.add(row.cardId);
    holdings.set(row.gamePlayerId, cards);
  }
  return holdings;
}

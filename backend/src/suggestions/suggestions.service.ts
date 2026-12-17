import {
  ConflictException,
  ForbiddenException,
  Injectable,
} from '@nestjs/common';
import { In, type EntityManager } from 'typeorm';
import { assertCardType } from '../cards/card-assertions';
import { CardType } from '../cards/enums/card-type.enum';
import type { GameState } from '../games/dto/game-state.dto';
import { PlayerHand } from '../games/entities/player-hand.entity';
import { TurnPhase } from '../games/enums/turn-phase.enum';
import { assertPhase } from '../games/game-assertions';
import { GamePlayService, updateGame } from '../games/game-play.service';
import { SuggestionResponse } from './entities/suggestion-response.entity';
import { Suggestion } from './entities/suggestion.entity';
import { ResponseResult } from './enums/response-result.enum';
import { planRefutation } from './refutation.rules';

@Injectable()
export class SuggestionsService {
  constructor(private readonly gamePlay: GamePlayService) {}

  suggest(
    code: string,
    userId: number,
    suspectCardId: number,
    weaponCardId: number,
  ): Promise<GameState> {
    return this.gamePlay.play(
      code,
      userId,
      async ({ manager, game, me, players }) => {
        assertPhase(
          game,
          [TurnPhase.InPlace, TurnPhase.Moving],
          game.turnPhase === TurnPhase.Rolling
            ? 'Role o dado antes de dar um palpite'
            : 'Você não pode dar outro palpite neste turno',
        );
        const place = me.currentPlaceCard;
        if (!place) {
          throw new ConflictException('Entre em um local para dar um palpite');
        }
        await assertCardType(manager, suspectCardId, CardType.Suspect);
        await assertCardType(manager, weaponCardId, CardType.Weapon);

        const suggestion = await manager.getRepository(Suggestion).save(
          manager.getRepository(Suggestion).create({
            gameId: game.id,
            gamePlayerId: me.id,
            turnNumber: game.currentTurnNumber,
            suspectCardId,
            weaponCardId,
            placeCardId: place.id,
          }),
        );

        const cardIds = [suspectCardId, weaponCardId, place.id];
        const holdings = await findHoldings(manager, game.id, cardIds);
        const { passedPlayerIds, responderId } = planRefutation(
          players,
          me.id,
          holdings,
          cardIds,
        );

        if (passedPlayerIds.length > 0) {
          await manager.getRepository(SuggestionResponse).insert(
            passedPlayerIds.map((playerId, index) => ({
              suggestionId: suggestion.id,
              responseOrder: index + 1,
              responderPlayerId: playerId,
              result: ResponseResult.Passed,
              shownCardId: null,
            })),
          );
        }

        await updateGame(manager, game, {
          diceValue: null,
          pendingResponderPlayerId: responderId,
          turnPhase:
            responderId === null
              ? TurnPhase.Ending
              : TurnPhase.WaitingRefutation,
        });
      },
    );
  }

  respond(code: string, userId: number, cardId: number): Promise<GameState> {
    return this.gamePlay.play(
      code,
      userId,
      async ({ manager, game, me }) => {
        assertPhase(
          game,
          [TurnPhase.WaitingRefutation],
          'Não há palpite aguardando refutação',
        );
        if (game.pendingResponderPlayerId !== me.id) {
          throw new ForbiddenException(
            'Não é você quem deve refutar este palpite',
          );
        }

        const suggestion = await manager
          .getRepository(Suggestion)
          .findOneOrFail({
            where: { gameId: game.id, turnNumber: game.currentTurnNumber },
            order: { id: 'DESC' },
          });
        const inSuggestion = [
          suggestion.suspectCardId,
          suggestion.weaponCardId,
          suggestion.placeCardId,
        ].includes(cardId);
        const inHand = await manager
          .getRepository(PlayerHand)
          .existsBy({ gamePlayerId: me.id, cardId });
        if (!inSuggestion || !inHand) {
          throw new ConflictException(
            'Mostre uma carta da sua mão que esteja no palpite',
          );
        }

        const responses = manager.getRepository(SuggestionResponse);
        await responses.insert({
          suggestionId: suggestion.id,
          responseOrder:
            (await responses.countBy({ suggestionId: suggestion.id })) + 1,
          responderPlayerId: me.id,
          result: ResponseResult.Showed,
          shownCardId: cardId,
        });

        await updateGame(manager, game, {
          pendingResponderPlayerId: null,
          turnPhase: TurnPhase.Ending,
        });
      },
      { requireTurn: false },
    );
  }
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

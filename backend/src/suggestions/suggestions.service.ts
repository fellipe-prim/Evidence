import {
  ConflictException,
  ForbiddenException,
  Injectable,
} from '@nestjs/common';
import { assertCardType } from '../cards/card-assertions';
import { CardType } from '../cards/enums/card-type.enum';
import type { GameState } from '../games/dto/game-state.dto';
import { GameEventType } from '../games/enums/game-event-type.enum';
import { TurnPhase } from '../games/enums/turn-phase.enum';
import { recordEvent } from '../games/events/game-events';
import { assertPhase } from '../games/game-assertions';
import { GamePlayService } from '../games/game-play.service';
import { updateGame } from '../games/game-state.updates';
import { Suggestion } from './entities/suggestion.entity';
import {
  continueRefutation,
  findActiveSuggestion,
  matchingCardIds,
  showCard,
} from './refutation.flow';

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
        await updateGame(manager, game, { diceValue: null });
        await recordEvent(manager, game, GameEventType.SuggestionMade, me.id, {
          suspectCardId,
          weaponCardId,
          placeCardId: place.id,
        });
        await continueRefutation(manager, game, suggestion, players);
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

        const suggestion = await findActiveSuggestion(manager, game);
        const matching = await matchingCardIds(manager, suggestion, me.id);
        if (!matching.includes(cardId)) {
          throw new ConflictException(
            'Mostre uma carta da sua mão que esteja no palpite',
          );
        }
        await showCard(manager, game, suggestion, me.id, cardId);
      },
      { requireTurn: false },
    );
  }
}

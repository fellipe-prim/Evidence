import { Injectable } from '@nestjs/common';
import { assertCardType } from '../cards/card-assertions';
import { CardType } from '../cards/enums/card-type.enum';
import type { GameState } from '../games/dto/game-state.dto';
import { GamePlayer } from '../games/entities/game-player.entity';
import { GameSolution } from '../games/entities/game-solution.entity';
import { TurnPhase } from '../games/enums/turn-phase.enum';
import { assertPhase } from '../games/game-assertions';
import { GameEventType } from '../games/enums/game-event-type.enum';
import { recordEvent } from '../games/events/game-events';
import { GamePlayService } from '../games/game-play.service';
import {
  finishGame,
  passTurn,
  settleIfOneRemains,
} from '../games/game-state.updates';
import type { AccuseInput } from './dto/accusation.schemas';
import { Accusation } from './entities/accusation.entity';

const PHASES_THAT_CAN_ACCUSE: readonly TurnPhase[] = [
  TurnPhase.Rolling,
  TurnPhase.Moving,
  TurnPhase.InPlace,
  TurnPhase.Ending,
];

@Injectable()
export class AccusationsService {
  constructor(private readonly gamePlay: GamePlayService) {}

  accuse(code: string, userId: number, input: AccuseInput): Promise<GameState> {
    return this.gamePlay.play(
      code,
      userId,
      async ({ manager, game, me, players }) => {
        assertPhase(
          game,
          PHASES_THAT_CAN_ACCUSE,
          'Aguarde a refutação do seu palpite',
        );
        await assertCardType(manager, input.suspectCardId, CardType.Suspect);
        await assertCardType(manager, input.weaponCardId, CardType.Weapon);
        await assertCardType(manager, input.placeCardId, CardType.Place);

        const solution = await manager
          .getRepository(GameSolution)
          .findOneByOrFail({ gameId: game.id });
        const isCorrect =
          solution.suspectCardId === input.suspectCardId &&
          solution.weaponCardId === input.weaponCardId &&
          solution.placeCardId === input.placeCardId;

        await manager.getRepository(Accusation).insert({
          gameId: game.id,
          gamePlayerId: me.id,
          turnNumber: game.currentTurnNumber,
          ...input,
          isCorrect,
        });
        await recordEvent(manager, game, GameEventType.AccusationMade, me.id, {
          ...input,
          isCorrect,
        });

        if (isCorrect) {
          await finishGame(manager, game, me.id, 'solved');
          return;
        }

        await manager
          .getRepository(GamePlayer)
          .update({ id: me.id }, { isEliminated: true });
        me.isEliminated = true;

        if (!(await settleIfOneRemains(manager, game, players))) {
          await passTurn(manager, game, players, me.id);
        }
      },
    );
  }
}

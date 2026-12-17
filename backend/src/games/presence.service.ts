import { Injectable } from '@nestjs/common';
import { randomInt } from 'node:crypto';
import {
  continueRefutation,
  findActiveSuggestion,
  matchingCardIds,
  showCard,
} from '../suggestions/refutation.flow';
import type { GameState } from './dto/game-state.dto';
import { GamePlayer } from './entities/game-player.entity';
import { GameEventType } from './enums/game-event-type.enum';
import { GameStatus } from './enums/game-status.enum';
import { TurnPhase } from './enums/turn-phase.enum';
import { recordEvent } from './events/game-events';
import { GameLockService } from './game-lock.service';
import { findPlayers, GamePlayService } from './game-play.service';
import { passTurn, settleIfOneRemains } from './game-state.updates';
import { isAway } from './presence.rules';

@Injectable()
export class PresenceService {
  constructor(
    private readonly gamePlay: GamePlayService,
    private readonly gameLock: GameLockService,
  ) {}

  abandon(code: string, userId: number): Promise<GameState> {
    return this.gamePlay.play(
      code,
      userId,
      async ({ manager, game, me, players }) => {
        const leftAt = new Date();
        await manager
          .getRepository(GamePlayer)
          .update({ id: me.id }, { leftAt, isEliminated: true });
        Object.assign(me, { leftAt, isEliminated: true });
        await recordEvent(manager, game, GameEventType.PlayerLeft, me.id);

        if (await settleIfOneRemains(manager, game, players)) return;

        if (
          game.turnPhase === TurnPhase.WaitingRefutation &&
          game.pendingResponderPlayerId === me.id
        ) {
          const suggestion = await findActiveSuggestion(manager, game);
          await continueRefutation(manager, game, suggestion, players);
          return;
        }
        if (game.currentTurnPlayerId === me.id) {
          await passTurn(manager, game, players, me.id);
        }
      },
      { requireTurn: false },
    );
  }

  resolveAbsence(code: string): Promise<void> {
    return this.gameLock.run(code, async (manager, game) => {
      if (game.status !== GameStatus.InProgress) return;
      const players = await findPlayers(manager, game.id);
      const now = new Date();
      const someonePresent = players.some(
        (player) => player.leftAt === null && !isAway(player, now),
      );
      if (!someonePresent) return;

      if (game.turnPhase === TurnPhase.WaitingRefutation) {
        const responder = players.find(
          (player) => player.id === game.pendingResponderPlayerId,
        );
        if (!responder || !isAway(responder, now)) return;
        const suggestion = await findActiveSuggestion(manager, game);
        const options = await matchingCardIds(
          manager,
          suggestion,
          responder.id,
        );
        await showCard(
          manager,
          game,
          suggestion,
          responder.id,
          options[randomInt(options.length)],
          true,
        );
        return;
      }

      const current = players.find(
        (player) => player.id === game.currentTurnPlayerId,
      );
      if (!current || !isAway(current, now)) return;
      await recordEvent(manager, game, GameEventType.TurnSkipped, current.id);
      await passTurn(manager, game, players, current.id);
    });
  }
}

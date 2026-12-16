import {
  ConflictException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { InjectDataSource } from '@nestjs/typeorm';
import { DataSource, type EntityManager } from 'typeorm';
import { Card } from '../cards/entities/card.entity';
import { CardType } from '../cards/enums/card-type.enum';
import {
  coordKey,
  computeReachableMoves,
  type BoardPawn,
  type Reachability,
} from './board/board.rules';
import { toGameState, type GameState } from './dto/game-state.dto';
import { Game } from './entities/game.entity';
import { GamePlayer } from './entities/game-player.entity';
import { GameSolution } from './entities/game-solution.entity';
import { PlayerHand } from './entities/player-hand.entity';
import { GameStatus } from './enums/game-status.enum';
import { TurnPhase } from './enums/turn-phase.enum';
import {
  assertInProgress,
  assertMyTurn,
  assertPhase,
  findPlayer,
} from './game-assertions';
import { GameLockService, normalizeCode } from './game-lock.service';
import { nextTurnPlayer, rollDie } from './turn.rules';

const NOT_IN_GAME = 'Você não está nesta partida';
const PLAYER_RELATIONS = {
  user: true,
  detective: true,
  currentPlaceCard: true,
} as const;
const CARD_TYPE_ORDER: readonly CardType[] = Object.values(CardType);

interface TurnContext {
  manager: EntityManager;
  game: Game;
  me: GamePlayer;
  players: GamePlayer[];
}

@Injectable()
export class GamePlayService {
  constructor(
    @InjectDataSource() private readonly dataSource: DataSource,
    private readonly gameLock: GameLockService,
  ) {}

  async getState(code: string, userId: number): Promise<GameState> {
    const manager = this.dataSource.manager;
    const game = await manager
      .getRepository(Game)
      .findOneBy({ code: normalizeCode(code) });
    if (!game) throw new NotFoundException('Sala não encontrada');
    return this.buildState(manager, game, userId);
  }

  rollDice(code: string, userId: number): Promise<GameState> {
    return this.playTurn(code, userId, async ({ manager, game }) => {
      assertPhase(
        game,
        [TurnPhase.Rolling],
        'Você já rolou o dado neste turno',
      );
      await updateGame(manager, game, {
        diceValue: rollDie(),
        turnPhase: TurnPhase.Moving,
      });
    });
  }

  moveTo(
    code: string,
    userId: number,
    x: number,
    y: number,
  ): Promise<GameState> {
    return this.playTurn(code, userId, async (context) => {
      const { manager, game, me } = context;
      assertMoving(game);
      if (!reachability(context).tiles.has(coordKey(x, y))) {
        throw new ConflictException('Essa casa está fora do seu alcance');
      }

      await manager
        .getRepository(GamePlayer)
        .update({ id: me.id }, { posX: x, posY: y, currentPlaceCardId: null });
      await updateGame(manager, game, {
        diceValue: null,
        turnPhase: TurnPhase.Ending,
      });
    });
  }

  enterPlace(
    code: string,
    userId: number,
    placeSlug: string,
  ): Promise<GameState> {
    return this.playTurn(code, userId, async (context) => {
      const { manager, game, me } = context;
      assertMoving(game);
      const place = await manager
        .getRepository(Card)
        .findOneBy({ slug: placeSlug, type: CardType.Place });
      if (!place) throw new NotFoundException('Local não encontrado');
      if (!reachability(context).places.has(place.slug)) {
        throw new ConflictException('Esse local está fora do seu alcance');
      }

      await manager
        .getRepository(GamePlayer)
        .update(
          { id: me.id },
          { currentPlaceCardId: place.id, posX: null, posY: null },
        );
      await updateGame(manager, game, {
        diceValue: null,
        turnPhase: TurnPhase.InPlace,
      });
    });
  }

  endTurn(code: string, userId: number): Promise<GameState> {
    return this.playTurn(
      code,
      userId,
      async ({ manager, game, me, players }) => {
        assertPhase(
          game,
          [TurnPhase.Moving, TurnPhase.InPlace, TurnPhase.Ending],
          'Role o dado antes de passar a vez',
        );
        const next = nextTurnPlayer(players, me.id);
        await updateGame(manager, game, {
          currentTurnPlayerId: next.id,
          currentTurnNumber: game.currentTurnNumber + 1,
          turnPhase: TurnPhase.Rolling,
          diceValue: null,
        });
      },
    );
  }

  private playTurn(
    code: string,
    userId: number,
    action: (context: TurnContext) => Promise<void>,
  ): Promise<GameState> {
    return this.gameLock.run(code, async (manager, game) => {
      assertInProgress(game);
      const players = await findPlayers(manager, game.id);
      const me = findPlayer(players, userId, NOT_IN_GAME);
      assertMyTurn(game, me);

      await action({ manager, game, me, players });

      const updated = await manager
        .getRepository(Game)
        .findOneByOrFail({ id: game.id });
      return this.buildState(manager, updated, userId);
    });
  }

  private async buildState(
    manager: EntityManager,
    game: Game,
    userId: number,
  ): Promise<GameState> {
    const players = await findPlayers(manager, game.id);
    const me = findPlayer(players, userId, NOT_IN_GAME);

    const hand = await manager.getRepository(PlayerHand).find({
      where: { gamePlayerId: me.id },
      relations: { card: true },
    });
    const cards = hand.map((item) => item.card).sort(compareCards);

    const solution =
      game.status === GameStatus.Finished
        ? await manager.getRepository(GameSolution).findOne({
            where: { gameId: game.id },
            relations: { suspectCard: true, weaponCard: true, placeCard: true },
          })
        : null;

    return toGameState(game, players, me, cards, solution);
  }
}

function findPlayers(
  manager: EntityManager,
  gameId: number,
): Promise<GamePlayer[]> {
  return manager.getRepository(GamePlayer).find({
    where: { gameId },
    relations: PLAYER_RELATIONS,
  });
}

function updateGame(
  manager: EntityManager,
  game: Game,
  changes: Partial<
    Pick<
      Game,
      'diceValue' | 'turnPhase' | 'currentTurnPlayerId' | 'currentTurnNumber'
    >
  >,
) {
  return manager.getRepository(Game).update({ id: game.id }, changes);
}

function assertMoving(game: Game): void {
  assertPhase(
    game,
    [TurnPhase.Moving],
    game.turnPhase === TurnPhase.Rolling
      ? 'Role o dado antes de andar'
      : 'Você já andou neste turno',
  );
}

function toPawn(player: GamePlayer): BoardPawn {
  return {
    id: player.id,
    placeId: player.currentPlaceCard?.slug ?? null,
    posX: player.posX,
    posY: player.posY,
  };
}

function reachability({ game, me, players }: TurnContext): Reachability {
  return computeReachableMoves(
    toPawn(me),
    game.diceValue ?? 0,
    players.map(toPawn),
  );
}

function compareCards(a: Card, b: Card): number {
  return (
    CARD_TYPE_ORDER.indexOf(a.type) - CARD_TYPE_ORDER.indexOf(b.type) ||
    a.name.localeCompare(b.name, 'pt-BR')
  );
}

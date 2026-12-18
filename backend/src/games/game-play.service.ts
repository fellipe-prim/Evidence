import {
  ConflictException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { InjectDataSource } from '@nestjs/typeorm';
import { DataSource, type EntityManager } from 'typeorm';
import { Accusation } from '../accusations/entities/accusation.entity';
import { Card } from '../cards/entities/card.entity';
import { CardType } from '../cards/enums/card-type.enum';
import { SuggestionResponse } from '../suggestions/entities/suggestion-response.entity';
import { Suggestion } from '../suggestions/entities/suggestion.entity';
import { ResponseResult } from '../suggestions/enums/response-result.enum';
import {
  buildBoardLookup,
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
const { doorToPlace } = buildBoardLookup();

export interface TurnContext {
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
    return this.play(code, userId, async ({ manager, game }) => {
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
    return this.play(code, userId, async (context) => {
      const { manager, game, me } = context;
      assertMoving(game);
      const key = coordKey(x, y);
      if (!reachability(context).tiles.has(key)) {
        throw new ConflictException('Essa casa está fora do seu alcance');
      }

      const doorPlace = doorToPlace.get(key);
      if (doorPlace) {
        await placePawnInside(
          manager,
          game,
          me,
          await findPlace(manager, doorPlace),
        );
        return;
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
    return this.play(code, userId, async (context) => {
      const { manager, game, me } = context;
      assertMoving(game);
      const place = await findPlace(manager, placeSlug);
      if (!reachability(context).places.has(place.slug)) {
        throw new ConflictException('Esse local está fora do seu alcance');
      }
      await placePawnInside(manager, game, me, place);
    });
  }

  endTurn(code: string, userId: number): Promise<GameState> {
    return this.play(code, userId, async ({ manager, game, me, players }) => {
      assertPhase(
        game,
        [TurnPhase.Moving, TurnPhase.InPlace, TurnPhase.Ending],
        game.turnPhase === TurnPhase.WaitingRefutation
          ? 'Aguarde a refutação do seu palpite'
          : 'Role o dado antes de passar a vez',
      );
      await passTurn(manager, game, players, me.id);
    });
  }

  play(
    code: string,
    userId: number,
    action: (context: TurnContext) => Promise<void>,
    { requireTurn = true }: { requireTurn?: boolean } = {},
  ): Promise<GameState> {
    return this.gameLock.run(code, async (manager, game) => {
      assertInProgress(game);
      const players = await findPlayers(manager, game.id);
      const me = findPlayer(players, userId, NOT_IN_GAME);
      if (requireTurn) assertMyTurn(game, me);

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
    const handCounts = await countPlayerHands(manager, game.id);

    const solution =
      game.status === GameStatus.Finished || me.isEliminated
        ? await manager.getRepository(GameSolution).findOne({
            where: { gameId: game.id },
            relations: { suspectCard: true, weaponCard: true, placeCard: true },
          })
        : null;

    const lastSuggestion = await manager.getRepository(Suggestion).findOne({
      where: { gameId: game.id },
      order: { id: 'DESC' },
      relations: {
        suspectCard: true,
        weaponCard: true,
        placeCard: true,
        responses: { shownCard: true },
      },
    });

    const shownToMe = await manager.getRepository(SuggestionResponse).find({
      where: {
        result: ResponseResult.Showed,
        suggestion: { gameId: game.id, gamePlayerId: me.id },
      },
      relations: { shownCard: true },
    });
    const seenCards = uniqueCards(
      shownToMe.flatMap((response) =>
        response.shownCard ? [response.shownCard] : [],
      ),
    );

    const accusations = await manager.getRepository(Accusation).find({
      where: { gameId: game.id },
      order: { id: 'ASC' },
      relations: { suspectCard: true, weaponCard: true, placeCard: true },
    });

    return toGameState(game, players, me, {
      hand: cards,
      handCounts,
      seenCards,
      solution,
      lastSuggestion,
      accusations,
    });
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

async function countPlayerHands(
  manager: EntityManager,
  gameId: number,
): Promise<Map<number, number>> {
  const rows = await manager
    .getRepository(PlayerHand)
    .createQueryBuilder('hand')
    .select('hand.gamePlayerId', 'playerId')
    .addSelect('COUNT(*)', 'count')
    .where('hand.gameId = :gameId', { gameId })
    .groupBy('hand.gamePlayerId')
    .getRawMany<{ playerId: string | number; count: string }>();

  return new Map(rows.map((row) => [Number(row.playerId), Number(row.count)]));
}

export function updateGame(
  manager: EntityManager,
  game: Game,
  changes: Partial<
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
  >,
) {
  return manager.getRepository(Game).update({ id: game.id }, changes);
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
}

export async function finishGame(
  manager: EntityManager,
  game: Game,
  winnerPlayerId: number,
): Promise<void> {
  await updateGame(manager, game, {
    status: GameStatus.Finished,
    winnerPlayerId,
    finishedAt: new Date(),
    diceValue: null,
    pendingResponderPlayerId: null,
  });
}

async function findPlace(manager: EntityManager, slug: string): Promise<Card> {
  const place = await manager
    .getRepository(Card)
    .findOneBy({ slug, type: CardType.Place });
  if (!place) throw new NotFoundException('Local não encontrado');
  return place;
}

async function placePawnInside(
  manager: EntityManager,
  game: Game,
  me: GamePlayer,
  place: Card,
): Promise<void> {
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

function uniqueCards(cards: Card[]): Card[] {
  const byId = new Map(cards.map((card) => [card.id, card]));
  return [...byId.values()].sort(compareCards);
}

function compareCards(a: Card, b: Card): number {
  return (
    CARD_TYPE_ORDER.indexOf(a.type) - CARD_TYPE_ORDER.indexOf(b.type) ||
    a.name.localeCompare(b.name, 'pt-BR')
  );
}

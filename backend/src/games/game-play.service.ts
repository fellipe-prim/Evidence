import {
  ConflictException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { InjectDataSource } from '@nestjs/typeorm';
import { DataSource, In, MoreThan, type EntityManager } from 'typeorm';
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
import { GameEvent } from './entities/game-event.entity';
import { Game } from './entities/game.entity';
import { GamePlayer } from './entities/game-player.entity';
import { GameSolution } from './entities/game-solution.entity';
import { PlayerHand } from './entities/player-hand.entity';
import { GameEventType } from './enums/game-event-type.enum';
import { GameStatus } from './enums/game-status.enum';
import { TurnPhase } from './enums/turn-phase.enum';
import { toGameEventDto, type GameEventDto } from './events/game-event.dto';
import { recordEvent } from './events/game-events';
import {
  assertInProgress,
  assertMyTurn,
  assertPhase,
  findPlayer,
} from './game-assertions';
import { GameLockService, normalizeCode } from './game-lock.service';
import { passTurn, updateGame } from './game-state.updates';
import { HEARTBEAT_THROTTLE_MS } from './presence.rules';
import { rollDie } from './turn.rules';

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
    const game = await findGameByCode(manager, code);
    await touchPresence(manager, game, userId);
    return this.buildState(manager, game, userId);
  }

  async listEvents(
    code: string,
    userId: number,
    afterId = 0,
  ): Promise<GameEventDto[]> {
    const manager = this.dataSource.manager;
    const game = await findGameByCode(manager, code);
    const players = await manager
      .getRepository(GamePlayer)
      .findBy({ gameId: game.id });
    const me = findPlayer(players, userId, NOT_IN_GAME);
    const events = await manager.getRepository(GameEvent).find({
      where: { gameId: game.id, id: MoreThan(afterId) },
      order: { id: 'ASC' },
    });
    return events.map((event) => toGameEventDto(event, me.id));
  }

  rollDice(code: string, userId: number): Promise<GameState> {
    return this.play(code, userId, async ({ manager, game, me }) => {
      assertPhase(
        game,
        [TurnPhase.Rolling],
        'Você já rolou o dado neste turno',
      );
      const value = rollDie();
      await updateGame(manager, game, {
        diceValue: value,
        turnPhase: TurnPhase.Moving,
      });
      await recordEvent(manager, game, GameEventType.DiceRolled, me.id, {
        value,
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
      await recordEvent(manager, game, GameEventType.Moved, me.id, { x, y });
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
      if (me.leftAt !== null) {
        throw new ConflictException('Você saiu desta partida');
      }
      if (requireTurn) assertMyTurn(game, me);
      me.lastSeenAt = new Date();
      await manager
        .getRepository(GamePlayer)
        .update({ id: me.id }, { lastSeenAt: me.lastSeenAt });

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
      game.status === GameStatus.Finished ||
      (me.isEliminated && me.leftAt === null)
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

    const lastEvent = await manager.getRepository(GameEvent).findOne({
      where: { gameId: game.id },
      order: { id: 'DESC' },
      select: { id: true },
    });

    return toGameState(game, players, me, {
      hand: cards,
      handCounts,
      seenCards,
      solution,
      lastSuggestion,
      accusations,
      revealedHands: await findRevealedHands(manager, players),
      lastEventId: lastEvent?.id ?? 0,
      now: new Date(),
    });
  }
}

export async function findGameByCode(
  manager: EntityManager,
  code: string,
): Promise<Game> {
  const game = await manager
    .getRepository(Game)
    .findOneBy({ code: normalizeCode(code) });
  if (!game) throw new NotFoundException('Sala não encontrada');
  return game;
}

export function findPlayers(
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

async function touchPresence(
  manager: EntityManager,
  game: Game,
  userId: number,
): Promise<void> {
  if (game.status !== GameStatus.InProgress) return;
  await manager
    .createQueryBuilder()
    .update(GamePlayer)
    .set({ lastSeenAt: () => 'now()' })
    .where('game_id = :gameId AND user_id = :userId AND left_at IS NULL', {
      gameId: game.id,
      userId,
    })
    .andWhere(
      `(last_seen_at IS NULL OR last_seen_at < now() - make_interval(secs => :throttle))`,
      { throttle: HEARTBEAT_THROTTLE_MS / 1000 },
    )
    .execute();
}

async function findRevealedHands(
  manager: EntityManager,
  players: readonly GamePlayer[],
): Promise<Map<number, Card[]>> {
  const leftIds = players
    .filter((player) => player.leftAt !== null)
    .map((player) => player.id);
  const revealed = new Map<number, Card[]>();
  if (leftIds.length === 0) return revealed;

  const rows = await manager.getRepository(PlayerHand).find({
    where: { gamePlayerId: In(leftIds) },
    relations: { card: true },
  });
  for (const row of rows) {
    revealed.set(row.gamePlayerId, [
      ...(revealed.get(row.gamePlayerId) ?? []),
      row.card,
    ]);
  }
  for (const [playerId, cards] of revealed) {
    revealed.set(playerId, cards.sort(compareCards));
  }
  return revealed;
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
  await recordEvent(manager, game, GameEventType.EnteredPlace, me.id, {
    place: place.slug,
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
    players.filter((player) => player.leftAt === null).map(toPawn),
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

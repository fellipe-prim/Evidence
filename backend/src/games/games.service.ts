import {
  ConflictException,
  ForbiddenException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { InjectDataSource } from '@nestjs/typeorm';
import { randomInt } from 'node:crypto';
import { DataSource, type EntityManager } from 'typeorm';
import { Card } from '../cards/entities/card.entity';
import { uniqueViolation } from '../common/utils/unique-violation';
import { DetectivesService } from '../detectives/detectives.service';
import { toRoom, type Room } from './dto/room.dto';
import { Game } from './entities/game.entity';
import { GamePlayer } from './entities/game-player.entity';
import { GameSolution } from './entities/game-solution.entity';
import { PlayerHand } from './entities/player-hand.entity';
import { GameStatus } from './enums/game-status.enum';
import { TurnPhase } from './enums/turn-phase.enum';
import {
  deal,
  drawSolution,
  MIN_PLAYERS_TO_START,
  shuffle,
} from './game-setup';

const CODE_ALPHABET = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
const CODE_LENGTH = 6;
const CODE_ATTEMPTS = 5;

const UNIQUE_MESSAGES: Record<string, string> = {
  uq_player_user: 'Você já está nesta sala',
  uq_player_detective: 'Este detetive já foi escolhido por outro jogador',
};

@Injectable()
export class GamesService {
  constructor(
    @InjectDataSource() private readonly dataSource: DataSource,
    private readonly detectivesService: DetectivesService,
  ) {}

  async createRoom(userId: number, detectiveId?: number): Promise<Room> {
    const detective = await this.pickDetective([], detectiveId);

    for (let attempt = 1; attempt <= CODE_ATTEMPTS; attempt++) {
      const code = generateCode();
      try {
        await this.dataSource.transaction(async (manager) => {
          const game = await manager
            .getRepository(Game)
            .save(
              manager.getRepository(Game).create({ code, hostUserId: userId }),
            );
          await manager.getRepository(GamePlayer).insert({
            gameId: game.id,
            userId,
            detectiveId: detective,
            turnOrder: 1,
          });
        });
        return this.findRoom(code);
      } catch (error) {
        if (uniqueViolation(error) !== 'uq_games_code') throw error;
      }
    }
    throw new ConflictException(
      'Não foi possível gerar um código de sala. Tente de novo.',
    );
  }

  async findRoom(code: string): Promise<Room> {
    const game = await this.dataSource.getRepository(Game).findOne({
      where: { code: normalizeCode(code) },
      relations: { players: { user: true, detective: true } },
    });
    if (!game) throw new NotFoundException('Sala não encontrada');
    return toRoom(game);
  }

  async joinRoom(
    code: string,
    userId: number,
    detectiveId?: number,
  ): Promise<Room> {
    await this.inLockedGame(code, async (manager, game) => {
      const players = await manager
        .getRepository(GamePlayer)
        .findBy({ gameId: game.id });
      if (players.some((player) => player.userId === userId)) return;

      assertWaiting(game);
      if (players.length >= game.maxPlayers) {
        throw new ConflictException('A sala está cheia');
      }

      await manager.getRepository(GamePlayer).insert({
        gameId: game.id,
        userId,
        detectiveId: await this.pickDetective(players, detectiveId),
        turnOrder: Math.max(0, ...players.map((p) => p.turnOrder)) + 1,
      });
    });
    return this.findRoom(code);
  }

  async changeDetective(
    code: string,
    userId: number,
    detectiveId: number,
  ): Promise<Room> {
    await this.inLockedGame(code, async (manager, game) => {
      assertWaiting(game);
      const players = await manager
        .getRepository(GamePlayer)
        .findBy({ gameId: game.id });
      const me = players.find((player) => player.userId === userId);
      if (!me) throw new ForbiddenException('Você não está nesta sala');
      if (me.detectiveId === detectiveId) return;

      const others = players.filter((player) => player.id !== me.id);
      await manager
        .getRepository(GamePlayer)
        .update(
          { id: me.id },
          { detectiveId: await this.pickDetective(others, detectiveId) },
        );
    });
    return this.findRoom(code);
  }

  async leaveRoom(code: string, userId: number): Promise<void> {
    await this.inLockedGame(code, async (manager, game) => {
      assertWaiting(game);
      const players = manager.getRepository(GamePlayer);
      const result = await players.delete({ gameId: game.id, userId });
      if (!result.affected) {
        throw new ForbiddenException('Você não está nesta sala');
      }

      const remaining = await players.find({
        where: { gameId: game.id },
        order: { turnOrder: 'ASC' },
      });
      const games = manager.getRepository(Game);
      if (remaining.length === 0) {
        await games.update(
          { id: game.id },
          { status: GameStatus.Cancelled, finishedAt: new Date() },
        );
      } else if (game.hostUserId === userId) {
        await games.update(
          { id: game.id },
          { hostUserId: remaining[0].userId },
        );
      }
    });
  }

  async startGame(code: string, userId: number): Promise<Room> {
    await this.inLockedGame(code, async (manager, game) => {
      if (game.hostUserId !== userId) {
        throw new ForbiddenException('Só o anfitrião pode iniciar a partida');
      }
      assertWaiting(game);

      const playerRepo = manager.getRepository(GamePlayer);
      const players = await playerRepo.find({
        where: { gameId: game.id },
        relations: { detective: true },
      });
      if (players.length < MIN_PLAYERS_TO_START) {
        throw new ConflictException(
          `São necessários pelo menos ${MIN_PLAYERS_TO_START} jogadores para iniciar`,
        );
      }

      const cards = await manager.getRepository(Card).find();
      const { solution, rest } = drawSolution(cards);
      await manager
        .getRepository(GameSolution)
        .insert({ gameId: game.id, ...solution });

      const order = shuffle(players);
      for (const [index, player] of order.entries()) {
        await playerRepo.update({ id: player.id }, { turnOrder: -(index + 1) });
      }
      for (const [index, player] of order.entries()) {
        await playerRepo.update(
          { id: player.id },
          {
            turnOrder: index + 1,
            currentPlaceCardId: null,
            posX: player.detective.startPosX,
            posY: player.detective.startPosY,
            isEliminated: false,
          },
        );
      }

      const hands = deal(order, rest);
      await manager.getRepository(PlayerHand).insert(
        order.flatMap((player, index) =>
          hands[index].map((card) => ({
            gameId: game.id,
            gamePlayerId: player.id,
            cardId: card.id,
          })),
        ),
      );

      await manager.getRepository(Game).update(
        { id: game.id },
        {
          status: GameStatus.InProgress,
          startedAt: new Date(),
          currentTurnNumber: 1,
          currentTurnPlayerId: order[0].id,
          turnPhase: TurnPhase.Rolling,
          diceValue: null,
        },
      );
    });
    return this.findRoom(code);
  }

  private async inLockedGame(
    code: string,
    work: (manager: EntityManager, game: Game) => Promise<void>,
  ): Promise<void> {
    try {
      await this.dataSource.transaction(async (manager) => {
        const game = await manager.getRepository(Game).findOne({
          where: { code: normalizeCode(code) },
          lock: { mode: 'pessimistic_write' },
        });
        if (!game) throw new NotFoundException('Sala não encontrada');
        await work(manager, game);
      });
    } catch (error) {
      const constraint = uniqueViolation(error);
      if (constraint !== null) {
        throw new ConflictException(
          UNIQUE_MESSAGES[constraint] ?? 'Conflito ao atualizar a sala',
        );
      }
      throw error;
    }
  }

  private async pickDetective(
    taken: Pick<GamePlayer, 'detectiveId'>[],
    requested?: number,
  ): Promise<number> {
    const takenIds = new Set(taken.map((player) => player.detectiveId));

    if (requested !== undefined) {
      await this.detectivesService.findById(requested);
      if (takenIds.has(requested)) {
        throw new ConflictException(UNIQUE_MESSAGES.uq_player_detective);
      }
      return requested;
    }

    const free = (await this.detectivesService.findAll()).find(
      (detective) => !takenIds.has(detective.id),
    );
    if (!free) throw new ConflictException('Não há detetives disponíveis');
    return free.id;
  }
}

function assertWaiting(game: Game): void {
  if (game.status !== GameStatus.Waiting) {
    throw new ConflictException(
      game.status === GameStatus.InProgress
        ? 'A partida já começou'
        : 'Esta sala não está mais aberta',
    );
  }
}

function normalizeCode(code: string): string {
  return code.trim().toUpperCase();
}

function generateCode(): string {
  let code = '';
  for (let i = 0; i < CODE_LENGTH; i++) {
    code += CODE_ALPHABET[randomInt(CODE_ALPHABET.length)];
  }
  return code;
}

import {
  ConflictException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { InjectDataSource } from '@nestjs/typeorm';
import { DataSource, type EntityManager } from 'typeorm';
import { uniqueViolation } from '../common/utils/unique-violation';
import { Game } from './entities/game.entity';

export type LockedGameWork<T> = (
  manager: EntityManager,
  game: Game,
) => Promise<T>;

export function normalizeCode(code: string): string {
  return code.trim().toUpperCase();
}

@Injectable()
export class GameLockService {
  constructor(@InjectDataSource() private readonly dataSource: DataSource) {}

  async run<T>(
    code: string,
    work: LockedGameWork<T>,
    uniqueMessages: Record<string, string> = {},
  ): Promise<T> {
    try {
      return await this.dataSource.transaction(async (manager) => {
        const game = await manager.getRepository(Game).findOne({
          where: { code: normalizeCode(code) },
          lock: { mode: 'pessimistic_write' },
        });
        if (!game) throw new NotFoundException('Sala não encontrada');
        return work(manager, game);
      });
    } catch (error) {
      const constraint = uniqueViolation(error);
      if (constraint !== null) {
        throw new ConflictException(
          uniqueMessages[constraint] ?? 'Conflito ao atualizar a partida',
        );
      }
      throw error;
    }
  }
}

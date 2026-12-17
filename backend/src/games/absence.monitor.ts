import { Injectable, Logger } from '@nestjs/common';
import { Interval } from '@nestjs/schedule';
import { InjectDataSource } from '@nestjs/typeorm';
import { DataSource } from 'typeorm';
import { Game } from './entities/game.entity';
import { GamePlayer } from './entities/game-player.entity';
import { GameStatus } from './enums/game-status.enum';
import { TurnPhase } from './enums/turn-phase.enum';
import { PresenceService } from './presence.service';
import { ABSENCE_TIMEOUT_MS } from './presence.rules';

const SWEEP_INTERVAL_MS = 5_000;

@Injectable()
export class AbsenceMonitor {
  private readonly logger = new Logger(AbsenceMonitor.name);
  private sweeping = false;

  constructor(
    @InjectDataSource() private readonly dataSource: DataSource,
    private readonly presence: PresenceService,
  ) {}

  @Interval(SWEEP_INTERVAL_MS)
  async sweep(): Promise<void> {
    if (this.sweeping) return;
    this.sweeping = true;
    try {
      for (const code of await this.findStalledGames()) {
        await this.presence.resolveAbsence(code).catch((error: unknown) => {
          this.logger.error(`Falha ao resolver ausência em ${code}`, error);
        });
      }
    } finally {
      this.sweeping = false;
    }
  }

  private async findStalledGames(): Promise<string[]> {
    const rows = await this.dataSource
      .getRepository(Game)
      .createQueryBuilder('game')
      .innerJoin(
        GamePlayer,
        'waiting',
        `waiting.id = CASE WHEN game.turnPhase = :refuting
          THEN game.pendingResponderPlayerId
          ELSE game.currentTurnPlayerId END`,
        { refuting: TurnPhase.WaitingRefutation },
      )
      .where('game.status = :status', { status: GameStatus.InProgress })
      .andWhere(
        `(waiting.lastSeenAt IS NULL OR waiting.lastSeenAt < now() - make_interval(secs => :timeout))`,
        { timeout: ABSENCE_TIMEOUT_MS / 1000 },
      )
      .select('game.code', 'code')
      .getRawMany<{ code: string }>();
    return rows.map((row) => row.code);
  }
}

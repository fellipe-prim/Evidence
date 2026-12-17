import { Module } from '@nestjs/common';
import { AbsenceMonitor } from './absence.monitor';
import { TypeOrmModule } from '@nestjs/typeorm';
import { DetectivesModule } from '../detectives/detectives.module';
import { Game } from './entities/game.entity';
import { GamePlayer } from './entities/game-player.entity';
import { GameSolution } from './entities/game-solution.entity';
import { PlayerHand } from './entities/player-hand.entity';
import { GameLockService } from './game-lock.service';
import { GamePlayController } from './game-play.controller';
import { GamePlayService } from './game-play.service';
import { GamesController } from './games.controller';
import { GamesService } from './games.service';
import { PresenceService } from './presence.service';

@Module({
  imports: [
    TypeOrmModule.forFeature([Game, GamePlayer, GameSolution, PlayerHand]),
    DetectivesModule,
  ],
  controllers: [GamesController, GamePlayController],
  providers: [
    GamesService,
    GamePlayService,
    GameLockService,
    PresenceService,
    AbsenceMonitor,
  ],
  exports: [GamePlayService],
})
export class GamesModule {}

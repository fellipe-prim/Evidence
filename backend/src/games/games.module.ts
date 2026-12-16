import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { DetectivesModule } from '../detectives/detectives.module';
import { Game } from './entities/game.entity';
import { GamePlayer } from './entities/game-player.entity';
import { GameSolution } from './entities/game-solution.entity';
import { PlayerHand } from './entities/player-hand.entity';
import { GamesController } from './games.controller';
import { GamesService } from './games.service';

@Module({
  imports: [
    TypeOrmModule.forFeature([Game, GamePlayer, GameSolution, PlayerHand]),
    DetectivesModule,
  ],
  controllers: [GamesController],
  providers: [GamesService],
})
export class GamesModule {}

import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { GamesModule } from '../games/games.module';
import { Accusation } from './entities/accusation.entity';
import { AccusationsController } from './accusations.controller';
import { AccusationsService } from './accusations.service';

@Module({
  imports: [TypeOrmModule.forFeature([Accusation]), GamesModule],
  controllers: [AccusationsController],
  providers: [AccusationsService],
})
export class AccusationsModule {}

import { Module } from '@nestjs/common';
import { AuthenticationModule } from '@nestjs/authentication';
import { ScheduleModule } from '@nestjs/schedule';
import { ThrottlerModule } from '@nestjs/throttler';
import { TypeOrmModule } from '@nestjs/typeorm';
import { AccusationsModule } from './accusations/accusations.module';
import { AuthModule } from './auth/auth.module';
import { CardsModule } from './cards/cards.module';
import { dataSourceOptions } from './data-source';
import { DetectivesModule } from './detectives/detectives.module';
import { GamesModule } from './games/games.module';
import { HealthController } from './health.controller';
import { NotesModule } from './notes/notes.module';
import { SuggestionsModule } from './suggestions/suggestions.module';
import { UsersModule } from './users/users.module';

@Module({
  imports: [
    AuthenticationModule.forRoot({}),
    ThrottlerModule.forRoot([{ ttl: 60_000, limit: 10 }]),
    ScheduleModule.forRoot(),
    TypeOrmModule.forRoot(dataSourceOptions),
    AuthModule,
    UsersModule,
    CardsModule,
    DetectivesModule,
    GamesModule,
    SuggestionsModule,
    AccusationsModule,
    NotesModule,
  ],
  controllers: [HealthController],
})
export class AppModule {}

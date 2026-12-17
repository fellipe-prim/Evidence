import {
  Body,
  Controller,
  Get,
  HttpCode,
  HttpStatus,
  Param,
  Post,
  Query,
} from '@nestjs/common';
import { CurrentUser } from '@nestjs/authentication';
import type { User } from '../users/entities/user.entity';
import type { GameState } from './dto/game-state.dto';
import { roomCodeSchema } from './dto/games.schemas';
import {
  enterPlaceSchema,
  moveSchema,
  type EnterPlaceInput,
  type MoveInput,
} from './dto/turn.schemas';
import { afterEventSchema } from './events/events.schemas';
import type { GameEventDto } from './events/game-event.dto';
import { GamePlayService } from './game-play.service';
import { PresenceService } from './presence.service';

@Controller('games/:code')
export class GamePlayController {
  constructor(
    private readonly gamePlayService: GamePlayService,
    private readonly presenceService: PresenceService,
  ) {}

  @Get('state')
  getState(
    @CurrentUser() user: User,
    @Param('code', { schema: roomCodeSchema }) code: string,
  ): Promise<GameState> {
    return this.gamePlayService.getState(code, user.id);
  }

  @Get('events')
  listEvents(
    @CurrentUser() user: User,
    @Param('code', { schema: roomCodeSchema }) code: string,
    @Query('after', { schema: afterEventSchema }) after?: number,
  ): Promise<GameEventDto[]> {
    return this.gamePlayService.listEvents(code, user.id, after);
  }

  @Post('abandon')
  @HttpCode(HttpStatus.OK)
  abandon(
    @CurrentUser() user: User,
    @Param('code', { schema: roomCodeSchema }) code: string,
  ): Promise<GameState> {
    return this.presenceService.abandon(code, user.id);
  }

  @Post('turn/roll')
  @HttpCode(HttpStatus.OK)
  rollDice(
    @CurrentUser() user: User,
    @Param('code', { schema: roomCodeSchema }) code: string,
  ): Promise<GameState> {
    return this.gamePlayService.rollDice(code, user.id);
  }

  @Post('turn/move')
  @HttpCode(HttpStatus.OK)
  move(
    @CurrentUser() user: User,
    @Param('code', { schema: roomCodeSchema }) code: string,
    @Body({ schema: moveSchema }) body: MoveInput,
  ): Promise<GameState> {
    return this.gamePlayService.moveTo(code, user.id, body.x, body.y);
  }

  @Post('turn/enter')
  @HttpCode(HttpStatus.OK)
  enterPlace(
    @CurrentUser() user: User,
    @Param('code', { schema: roomCodeSchema }) code: string,
    @Body({ schema: enterPlaceSchema }) body: EnterPlaceInput,
  ): Promise<GameState> {
    return this.gamePlayService.enterPlace(code, user.id, body.place);
  }

  @Post('turn/end')
  @HttpCode(HttpStatus.OK)
  endTurn(
    @CurrentUser() user: User,
    @Param('code', { schema: roomCodeSchema }) code: string,
  ): Promise<GameState> {
    return this.gamePlayService.endTurn(code, user.id);
  }
}

import {
  Body,
  Controller,
  HttpCode,
  HttpStatus,
  Param,
  Post,
} from '@nestjs/common';
import { CurrentUser } from '@nestjs/authentication';
import type { GameState } from '../games/dto/game-state.dto';
import { roomCodeSchema } from '../games/dto/games.schemas';
import type { User } from '../users/entities/user.entity';
import { AccusationsService } from './accusations.service';
import { accuseSchema, type AccuseInput } from './dto/accusation.schemas';

@Controller('games/:code/accusations')
export class AccusationsController {
  constructor(private readonly accusationsService: AccusationsService) {}

  @Post()
  @HttpCode(HttpStatus.OK)
  accuse(
    @CurrentUser() user: User,
    @Param('code', { schema: roomCodeSchema }) code: string,
    @Body({ schema: accuseSchema }) body: AccuseInput,
  ): Promise<GameState> {
    return this.accusationsService.accuse(code, user.id, body);
  }
}

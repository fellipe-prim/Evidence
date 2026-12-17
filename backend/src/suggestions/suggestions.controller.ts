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
import {
  respondSchema,
  suggestSchema,
  type RespondInput,
  type SuggestInput,
} from './dto/suggestion.schemas';
import { SuggestionsService } from './suggestions.service';

@Controller('games/:code/suggestions')
export class SuggestionsController {
  constructor(private readonly suggestionsService: SuggestionsService) {}

  @Post()
  @HttpCode(HttpStatus.OK)
  suggest(
    @CurrentUser() user: User,
    @Param('code', { schema: roomCodeSchema }) code: string,
    @Body({ schema: suggestSchema }) body: SuggestInput,
  ): Promise<GameState> {
    return this.suggestionsService.suggest(
      code,
      user.id,
      body.suspectCardId,
      body.weaponCardId,
    );
  }

  @Post('respond')
  @HttpCode(HttpStatus.OK)
  respond(
    @CurrentUser() user: User,
    @Param('code', { schema: roomCodeSchema }) code: string,
    @Body({ schema: respondSchema }) body: RespondInput,
  ): Promise<GameState> {
    return this.suggestionsService.respond(code, user.id, body.cardId);
  }
}

import {
  Body,
  Controller,
  Get,
  HttpCode,
  HttpStatus,
  Param,
  Patch,
  Post,
} from '@nestjs/common';
import { CurrentUser } from '@nestjs/authentication';
import type { User } from '../users/entities/user.entity';
import {
  changeDetectiveSchema,
  joinRoomSchema,
  roomCodeSchema,
  type ChangeDetectiveInput,
  type JoinRoomInput,
} from './dto/games.schemas';
import type { MyGame } from './dto/my-game.dto';
import type { Room } from './dto/room.dto';
import { GamesService } from './games.service';

@Controller('games')
export class GamesController {
  constructor(private readonly gamesService: GamesService) {}

  @Post()
  createRoom(
    @CurrentUser() user: User,
    @Body({ schema: joinRoomSchema }) body: JoinRoomInput,
  ): Promise<Room> {
    return this.gamesService.createRoom(user.id, body.detectiveId);
  }

  @Get('mine')
  findMine(@CurrentUser() user: User): Promise<MyGame[]> {
    return this.gamesService.findMine(user.id);
  }

  @Get(':code')
  findRoom(
    @Param('code', { schema: roomCodeSchema }) code: string,
  ): Promise<Room> {
    return this.gamesService.findRoom(code);
  }

  @Post(':code/join')
  @HttpCode(HttpStatus.OK)
  joinRoom(
    @CurrentUser() user: User,
    @Param('code', { schema: roomCodeSchema }) code: string,
    @Body({ schema: joinRoomSchema }) body: JoinRoomInput,
  ): Promise<Room> {
    return this.gamesService.joinRoom(code, user.id, body.detectiveId);
  }

  @Patch(':code/me')
  changeDetective(
    @CurrentUser() user: User,
    @Param('code', { schema: roomCodeSchema }) code: string,
    @Body({ schema: changeDetectiveSchema }) body: ChangeDetectiveInput,
  ): Promise<Room> {
    return this.gamesService.changeDetective(code, user.id, body.detectiveId);
  }

  @Post(':code/start')
  @HttpCode(HttpStatus.OK)
  startGame(
    @CurrentUser() user: User,
    @Param('code', { schema: roomCodeSchema }) code: string,
  ): Promise<Room> {
    return this.gamesService.startGame(code, user.id);
  }

  @Post(':code/leave')
  @HttpCode(HttpStatus.NO_CONTENT)
  leaveRoom(
    @CurrentUser() user: User,
    @Param('code', { schema: roomCodeSchema }) code: string,
  ): Promise<void> {
    return this.gamesService.leaveRoom(code, user.id);
  }
}

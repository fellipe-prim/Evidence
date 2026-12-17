import {
  Body,
  Controller,
  Delete,
  Get,
  HttpCode,
  HttpStatus,
  Param,
  Put,
} from '@nestjs/common';
import { CurrentUser } from '@nestjs/authentication';
import { roomCodeSchema } from '../games/dto/games.schemas';
import type { User } from '../users/entities/user.entity';
import type { NoteDto } from './dto/note.dto';
import {
  noteCardIdSchema,
  saveNoteSchema,
  type SaveNoteInput,
} from './dto/note.schemas';
import { NotesService } from './notes.service';

@Controller('games/:code/notes')
export class NotesController {
  constructor(private readonly notesService: NotesService) {}

  @Get()
  list(
    @CurrentUser() user: User,
    @Param('code', { schema: roomCodeSchema }) code: string,
  ): Promise<NoteDto[]> {
    return this.notesService.list(code, user.id);
  }

  @Put(':cardId')
  save(
    @CurrentUser() user: User,
    @Param('code', { schema: roomCodeSchema }) code: string,
    @Param('cardId', { schema: noteCardIdSchema }) cardId: number,
    @Body({ schema: saveNoteSchema }) body: SaveNoteInput,
  ): Promise<NoteDto> {
    return this.notesService.save(code, user.id, cardId, body);
  }

  @Delete()
  @HttpCode(HttpStatus.NO_CONTENT)
  clear(
    @CurrentUser() user: User,
    @Param('code', { schema: roomCodeSchema }) code: string,
  ): Promise<void> {
    return this.notesService.clear(code, user.id);
  }
}

import { Injectable, NotFoundException } from '@nestjs/common';
import { InjectDataSource } from '@nestjs/typeorm';
import { DataSource } from 'typeorm';
import { Card } from '../cards/entities/card.entity';
import { GamePlayer } from '../games/entities/game-player.entity';
import { assertInProgress, findPlayer } from '../games/game-assertions';
import { findGameByCode } from '../games/game-play.service';
import { toNoteDto, type NoteDto } from './dto/note.dto';
import type { SaveNoteInput } from './dto/note.schemas';
import { PlayerNote } from './entities/player-note.entity';

const NOT_IN_GAME = 'Você não está nesta partida';

@Injectable()
export class NotesService {
  constructor(@InjectDataSource() private readonly dataSource: DataSource) {}

  async list(code: string, userId: number): Promise<NoteDto[]> {
    const me = await this.findMe(code, userId);
    const notes = await this.dataSource
      .getRepository(PlayerNote)
      .find({ where: { gamePlayerId: me.id }, order: { cardId: 'ASC' } });
    return notes.map(toNoteDto);
  }

  async save(
    code: string,
    userId: number,
    cardId: number,
    input: SaveNoteInput,
  ): Promise<NoteDto> {
    const me = await this.findMe(code, userId, { requireInProgress: true });
    const cardExists = await this.dataSource
      .getRepository(Card)
      .existsBy({ id: cardId });
    if (!cardExists) throw new NotFoundException('Carta não encontrada');

    const notes = this.dataSource.getRepository(PlayerNote);
    await notes.upsert(
      {
        gamePlayerId: me.id,
        cardId,
        mark: input.mark,
        customNote: input.customNote,
      },
      ['gamePlayerId', 'cardId'],
    );
    return toNoteDto(
      await notes.findOneByOrFail({ gamePlayerId: me.id, cardId }),
    );
  }

  async clear(code: string, userId: number): Promise<void> {
    const me = await this.findMe(code, userId, { requireInProgress: true });
    await this.dataSource
      .getRepository(PlayerNote)
      .delete({ gamePlayerId: me.id });
  }

  private async findMe(
    code: string,
    userId: number,
    { requireInProgress = false } = {},
  ): Promise<GamePlayer> {
    const manager = this.dataSource.manager;
    const game = await findGameByCode(manager, code);
    if (requireInProgress) assertInProgress(game);
    const players = await manager
      .getRepository(GamePlayer)
      .findBy({ gameId: game.id });
    return findPlayer(players, userId, NOT_IN_GAME);
  }
}

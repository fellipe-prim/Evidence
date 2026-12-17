import type { PlayerNote } from '../entities/player-note.entity';
import type { NoteMark } from '../enums/note-mark.enum';

export interface NoteDto {
  cardId: number;
  mark: NoteMark;
  customNote: string | null;
  updatedAt: Date;
}

export function toNoteDto(note: PlayerNote): NoteDto {
  return {
    cardId: note.cardId,
    mark: note.mark,
    customNote: note.customNote,
    updatedAt: note.updatedAt,
  };
}

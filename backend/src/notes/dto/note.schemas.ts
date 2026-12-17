import { z } from 'zod';
import { NoteMark } from '../enums/note-mark.enum';

export const noteCardIdSchema = z.coerce
  .number({ error: 'Carta inválida' })
  .int('Carta inválida')
  .positive('Carta inválida');

export const saveNoteSchema = z.object({
  mark: z.enum(NoteMark, { error: 'Marcação inválida' }),
  customNote: z
    .string()
    .trim()
    .max(100, 'A anotação pode ter no máximo 100 caracteres')
    .nullable()
    .optional()
    .transform((value) => (value ? value : null)),
});
export type SaveNoteInput = z.infer<typeof saveNoteSchema>;

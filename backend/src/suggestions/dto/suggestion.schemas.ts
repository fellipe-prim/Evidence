import { z } from 'zod';
import { cardIdSchema } from '../../cards/dto/card-id.schema';

export const suggestSchema = z.object({
  suspectCardId: cardIdSchema('um suspeito'),
  weaponCardId: cardIdSchema('uma arma'),
});
export type SuggestInput = z.infer<typeof suggestSchema>;

export const respondSchema = z.object({
  cardId: cardIdSchema('uma carta para mostrar'),
});
export type RespondInput = z.infer<typeof respondSchema>;

import { z } from 'zod';
import { cardIdSchema } from '../../cards/dto/card-id.schema';

export const accuseSchema = z.object({
  suspectCardId: cardIdSchema('um suspeito'),
  weaponCardId: cardIdSchema('uma arma'),
  placeCardId: cardIdSchema('um local'),
});
export type AccuseInput = z.infer<typeof accuseSchema>;

import { z } from 'zod';
import { BOARD_GRID_SIZE } from '../board/board.layout';

const coordinateSchema = z
  .number({ error: 'A coordenada deve ser um número' })
  .int('A coordenada deve ser um número inteiro')
  .min(0, 'Coordenada fora do tabuleiro')
  .max(BOARD_GRID_SIZE - 1, 'Coordenada fora do tabuleiro');

export const moveSchema = z.object({
  x: coordinateSchema,
  y: coordinateSchema,
});
export type MoveInput = z.infer<typeof moveSchema>;

export const enterPlaceSchema = z.object({
  place: z
    .string({ error: 'Informe o local' })
    .trim()
    .min(1, 'Informe o local'),
});
export type EnterPlaceInput = z.infer<typeof enterPlaceSchema>;

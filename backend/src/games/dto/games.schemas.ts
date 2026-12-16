import { z } from 'zod';

export const roomCodeSchema = z
  .string()
  .trim()
  .toUpperCase()
  .regex(/^[A-Z0-9]{6}$/, 'Código de sala inválido');

const detectiveIdSchema = z
  .number({ error: 'O detetive deve ser um número' })
  .int('O detetive deve ser um número inteiro')
  .positive('O detetive deve ser positivo');

export const joinRoomSchema = z
  .object({ detectiveId: detectiveIdSchema.optional() })
  .default({});
export type JoinRoomInput = z.infer<typeof joinRoomSchema>;

export const changeDetectiveSchema = z.object({
  detectiveId: detectiveIdSchema,
});
export type ChangeDetectiveInput = z.infer<typeof changeDetectiveSchema>;

import { z } from 'zod';

const username = z
  .string({ error: 'Informe o apelido' })
  .trim()
  .min(3, 'O apelido deve ter pelo menos 3 caracteres')
  .max(20, 'O apelido deve ter no máximo 20 caracteres')
  .regex(/^[a-zA-Z0-9_]+$/, 'Use apenas letras sem acento, números e _');

const email = z
  .string({ error: 'Informe o e-mail' })
  .trim()
  .toLowerCase()
  .max(255, 'O e-mail deve ter no máximo 255 caracteres')
  .pipe(z.email('Informe um e-mail válido'));

export const registerSchema = z.object({
  username,
  email,
  password: z
    .string({ error: 'Informe a senha' })
    .min(8, 'A senha deve ter pelo menos 8 caracteres')
    .max(128, 'A senha deve ter no máximo 128 caracteres'),
});
export type RegisterInput = z.infer<typeof registerSchema>;

export const loginSchema = z.object({
  email,
  password: z.string({ error: 'Informe a senha' }).min(1, 'Informe a senha'),
});
export type LoginInput = z.infer<typeof loginSchema>;

export const guestSchema = z.object({ username });
export type GuestInput = z.infer<typeof guestSchema>;

import { z } from 'zod';

export const cardIdSchema = (label: string) =>
  z
    .number({ error: `Escolha ${label}` })
    .int(`Escolha ${label}`)
    .positive(`Escolha ${label}`);

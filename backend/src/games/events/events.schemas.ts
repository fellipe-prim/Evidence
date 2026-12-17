import { z } from 'zod';

export const afterEventSchema = z.coerce
  .number({ error: 'Informe um evento válido' })
  .int('Informe um evento válido')
  .min(0, 'Informe um evento válido')
  .optional();

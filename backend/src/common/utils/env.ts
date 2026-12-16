import { config } from 'dotenv';

config({ path: ['.env', '../.env'], quiet: true });

export function requireEnv(name: string): string {
  const value = process.env[name];
  if (!value) {
    throw new Error(`${name} não definida (veja o .env.example na raiz)`);
  }
  return value;
}

export const isProduction = process.env.NODE_ENV === 'production';

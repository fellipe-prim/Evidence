import type { User } from '../users/entities/user.entity';

/** Cookie httpOnly com o JWT da sessão: o JavaScript do front nunca lê o token. */
export const SESSION_COOKIE = 'evidence_session';

export const SESSION_TTL_DAYS = 7;
export const SESSION_TTL_MS = SESSION_TTL_DAYS * 24 * 60 * 60 * 1000;

export interface SessionClaims {
  sub: number;
}

declare module '@nestjs/authentication' {
  interface AuthenticationTypes {
    user: User;
  }
}

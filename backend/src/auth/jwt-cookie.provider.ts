import { Injectable, type ExecutionContext } from '@nestjs/common';
import {
  AuthenticationError,
  AuthenticationProvider,
  AuthenticationRegistry,
} from '@nestjs/authentication';
import { JwtService } from '@nestjs/jwt';
import type { User } from '../users/entities/user.entity';
import { UsersService } from '../users/users.service';
import { SESSION_COOKIE, type SessionClaims } from './auth.constants';

@Injectable()
export class JwtCookieAuth extends AuthenticationProvider<User> {
  constructor(
    private readonly jwt: JwtService,
    private readonly users: UsersService,
    registry: AuthenticationRegistry,
  ) {
    super();
    registry.registerProvider(this);
  }

  async authenticate(context: ExecutionContext) {
    const token = readCookie(this.header(context, 'cookie'), SESSION_COOKIE);
    if (!token) return null; // sem credenciais: o guard responde 401

    let claims: SessionClaims;
    try {
      claims = await this.jwt.verifyAsync<SessionClaims>(token);
    } catch {
      throw new AuthenticationError('Sessão inválida ou expirada');
    }

    const user = await this.users.findById(claims.sub);
    if (!user) throw new AuthenticationError('Sessão inválida ou expirada');
    return { user };
  }
}

function readCookie(header: string | undefined, name: string): string | null {
  if (!header) return null;
  for (const part of header.split(';')) {
    const [key, ...value] = part.trim().split('=');
    if (key === name) {
      try {
        return decodeURIComponent(value.join('='));
      } catch {
        return null;
      }
    }
  }
  return null;
}

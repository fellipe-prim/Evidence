import { Injectable, UnauthorizedException } from '@nestjs/common';
import { PasswordHasher } from '@nestjs/authentication';
import { JwtService } from '@nestjs/jwt';
import type { User } from '../users/entities/user.entity';
import { UsersService } from '../users/users.service';
import type { SessionClaims } from './auth.constants';
import type { GuestInput, LoginInput, RegisterInput } from './dto/auth.schemas';

@Injectable()
export class AuthService {
  constructor(
    private readonly users: UsersService,
    private readonly passwordHasher: PasswordHasher,
    private readonly jwt: JwtService,
  ) {}

  async register({ username, email, password }: RegisterInput): Promise<User> {
    const passwordHash = await this.passwordHasher.hash(password);
    return this.users.createAccount({ username, email, passwordHash });
  }

  guest({ username }: GuestInput): Promise<User> {
    return this.users.createGuest(username);
  }

  async login({ email, password }: LoginInput): Promise<User> {
    const found = await this.users.findCredentialsByEmail(email);
    const valid = await this.passwordHasher.verify(
      password,
      found?.passwordHash,
    );
    if (!valid || !found?.passwordHash) {
      throw new UnauthorizedException('E-mail ou senha incorretos');
    }

    if (this.passwordHasher.needsRehash(found.passwordHash)) {
      await this.users.updatePasswordHash(
        found.user.id,
        await this.passwordHasher.hash(password),
      );
    }
    return found.user;
  }

  createSessionToken(user: User): Promise<string> {
    const claims: SessionClaims = { sub: user.id };
    return this.jwt.signAsync(claims);
  }
}

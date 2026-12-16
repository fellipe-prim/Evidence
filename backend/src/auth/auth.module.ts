import { Module } from '@nestjs/common';
import { JwtModule } from '@nestjs/jwt';
import { requireEnv } from '../common/utils/env';
import { UsersModule } from '../users/users.module';
import { SESSION_TTL_DAYS } from './auth.constants';
import { AuthController } from './auth.controller';
import { AuthService } from './auth.service';
import { JwtCookieAuth } from './jwt-cookie.provider';

function jwtSecret(): string {
  const secret = requireEnv('JWT_SECRET');
  if (Buffer.byteLength(secret) < 32) {
    throw new Error(
      'JWT_SECRET precisa ter pelo menos 32 bytes (gere com: openssl rand -base64 32)',
    );
  }
  return secret;
}

@Module({
  imports: [
    UsersModule,
    JwtModule.registerAsync({
      useFactory: () => ({
        secret: jwtSecret(),
        signOptions: { expiresIn: `${SESSION_TTL_DAYS}d` },
        verifyOptions: { algorithms: ['HS256'] },
      }),
    }),
  ],
  controllers: [AuthController],
  providers: [AuthService, JwtCookieAuth],
})
export class AuthModule {}

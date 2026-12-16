import {
  Body,
  Controller,
  Get,
  HttpCode,
  HttpStatus,
  Post,
  Res,
  UseGuards,
} from '@nestjs/common';
import { CurrentUser, Public } from '@nestjs/authentication';
import { ThrottlerGuard } from '@nestjs/throttler';
import type { CookieOptions, Response } from 'express';
import { isProduction } from '../common/utils/env';
import { toPublicUser, type PublicUser } from '../users/dto/public-user.dto';
import type { User } from '../users/entities/user.entity';
import { SESSION_COOKIE, SESSION_TTL_MS } from './auth.constants';
import { AuthService } from './auth.service';
import {
  guestSchema,
  loginSchema,
  registerSchema,
  type GuestInput,
  type LoginInput,
  type RegisterInput,
} from './dto/auth.schemas';

const cookieOptions: CookieOptions = {
  httpOnly: true,
  sameSite: 'lax',
  secure: isProduction,
  path: '/',
};

@Controller('auth')
export class AuthController {
  constructor(private readonly auth: AuthService) {}

  @Public()
  @UseGuards(ThrottlerGuard)
  @Post('register')
  async register(
    @Body({ schema: registerSchema }) body: RegisterInput,
    @Res({ passthrough: true }) response: Response,
  ): Promise<PublicUser> {
    const user = await this.auth.register(body);
    return this.startSession(response, user);
  }

  @Public()
  @UseGuards(ThrottlerGuard)
  @Post('guest')
  async guest(
    @Body({ schema: guestSchema }) body: GuestInput,
    @Res({ passthrough: true }) response: Response,
  ): Promise<PublicUser> {
    const user = await this.auth.guest(body);
    return this.startSession(response, user);
  }

  @Public()
  @UseGuards(ThrottlerGuard)
  @Post('login')
  @HttpCode(HttpStatus.OK)
  async login(
    @Body({ schema: loginSchema }) body: LoginInput,
    @Res({ passthrough: true }) response: Response,
  ): Promise<PublicUser> {
    const user = await this.auth.login(body);
    return this.startSession(response, user);
  }

  @Public()
  @Post('logout')
  @HttpCode(HttpStatus.NO_CONTENT)
  logout(@Res({ passthrough: true }) response: Response): void {
    response.clearCookie(SESSION_COOKIE, cookieOptions);
  }

  @Get('me')
  me(@CurrentUser() user: User): PublicUser {
    return toPublicUser(user);
  }

  private async startSession(
    response: Response,
    user: User,
  ): Promise<PublicUser> {
    const token = await this.auth.createSessionToken(user);
    response.cookie(SESSION_COOKIE, token, {
      ...cookieOptions,
      maxAge: SESSION_TTL_MS,
    });
    return toPublicUser(user);
  }
}

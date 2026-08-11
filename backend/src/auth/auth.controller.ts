import {
  Body,
  Controller,
  Get,
  HttpCode,
  Inject,
  Post,
  Req,
  Res,
  UseGuards,
} from '@nestjs/common';
import type { ConfigType } from '@nestjs/config';
import { ApiBearerAuth, ApiOperation, ApiTags } from '@nestjs/swagger';
import type { Request, Response } from 'express';
import envConfig from '../config/env';
import { AuthService } from './auth.service';
import { CurrentUser } from './current-user.decorator';
import type { AuthUser } from './current-user.decorator';
import { LoginDto, SignupDto } from './dto';
import { JwtAuthGuard } from './jwt-auth.guard';

const COOKIE = 'refresh_token';

@ApiTags('auth')
@Controller('auth')
export class AuthController {
  constructor(
    private readonly auth: AuthService,
    @Inject(envConfig.KEY) private readonly env: ConfigType<typeof envConfig>,
  ) {}

  @Post('signup')
  @ApiOperation({ summary: 'Create an account and start a session' })
  async signup(
    @Body() dto: SignupDto,
    @Res({ passthrough: true }) res: Response,
  ) {
    return this.respond(res, await this.auth.signup(dto.email, dto.password));
  }

  @Post('login')
  @HttpCode(200)
  async login(
    @Body() dto: LoginDto,
    @Res({ passthrough: true }) res: Response,
  ) {
    return this.respond(res, await this.auth.login(dto.email, dto.password));
  }

  @Post('refresh')
  @HttpCode(200)
  @ApiOperation({
    summary: 'Exchange the refresh cookie for a new access token',
  })
  async refresh(
    @Req() req: Request,
    @Res({ passthrough: true }) res: Response,
  ) {
    return this.respond(
      res,
      await this.auth.refresh(req.cookies?.[COOKIE] as string | undefined),
    );
  }

  @Post('logout')
  @HttpCode(204)
  async logout(@Req() req: Request, @Res({ passthrough: true }) res: Response) {
    await this.auth.logout(req.cookies?.[COOKIE] as string | undefined);
    res.clearCookie(COOKIE, { path: '/api/auth' });
  }

  @Get('me')
  @UseGuards(JwtAuthGuard)
  @ApiBearerAuth()
  me(@CurrentUser() user: AuthUser) {
    return this.auth.me(user.id);
  }

  /** Refresh token never touches JS: httpOnly cookie scoped to the auth routes. */
  private respond(
    res: Response,
    result: {
      accessToken: string;
      refreshToken: string;
      expiresAt: Date;
      user: unknown;
    },
  ) {
    res.cookie(COOKIE, result.refreshToken, {
      httpOnly: true,
      sameSite: 'lax',
      secure: this.env.cookieSecure,
      path: '/api/auth',
      expires: result.expiresAt,
    });
    return { accessToken: result.accessToken, user: result.user };
  }
}

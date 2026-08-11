import {
  ConflictException,
  Inject,
  Injectable,
  UnauthorizedException,
} from '@nestjs/common';
import type { ConfigType } from '@nestjs/config';
import { JwtService } from '@nestjs/jwt';
import * as argon2 from 'argon2';
import { createHash, randomBytes, randomUUID } from 'node:crypto';
import envConfig from '../config/env';
import { RefreshTokensRepository } from './refresh-tokens.repository';
import { UsersRepository } from './users.repository';

/** Opaque tokens are already high-entropy, so a fast digest is enough; argon2 is for guessable secrets. */
const hashToken = (raw: string) =>
  createHash('sha256').update(raw).digest('hex');

/** Real hash of a throwaway secret, so an unknown-email login costs the same time as a wrong password. */
let dummyHash: Promise<string> | undefined;
const getDummyHash = () =>
  (dummyHash ??= argon2.hash(randomBytes(32).toString('hex')));

@Injectable()
export class AuthService {
  constructor(
    private readonly users: UsersRepository,
    private readonly refreshTokens: RefreshTokensRepository,
    private readonly jwt: JwtService,
    @Inject(envConfig.KEY) private readonly env: ConfigType<typeof envConfig>,
  ) {}

  async signup(email: string, password: string) {
    if (await this.users.findByEmail(email)) {
      throw new ConflictException('Email already registered');
    }
    const user = await this.users.create(email, await argon2.hash(password));
    return this.issue(user.id, user.email, randomUUID());
  }

  async login(email: string, password: string) {
    const user = await this.users.findByEmail(email);
    const ok = await argon2
      .verify(user?.password_hash ?? (await getDummyHash()), password)
      .catch(() => false);
    if (!user || !ok) throw new UnauthorizedException('Invalid credentials');
    return this.issue(user.id, user.email, randomUUID());
  }

  async refresh(rawToken: string | undefined) {
    if (!rawToken) throw new UnauthorizedException('Missing refresh token');
    const row = await this.refreshTokens.findByHash(hashToken(rawToken));
    if (!row || row.revoked_at || row.expires_at < new Date()) {
      throw new UnauthorizedException('Invalid refresh token');
    }
    if (row.rotated_at) {
      // Already spent: stolen cookie or replay. Burn the whole family.
      await this.refreshTokens.revokeFamily(row.family_id);
      throw new UnauthorizedException('Refresh token reuse detected');
    }
    const user = await this.users.findById(row.user_id);
    if (!user) throw new UnauthorizedException('Invalid refresh token');

    await this.refreshTokens.markRotated(row.id);
    return this.issue(user.id, user.email, row.family_id);
  }

  async logout(rawToken: string | undefined) {
    if (!rawToken) return;
    const row = await this.refreshTokens.findByHash(hashToken(rawToken));
    if (row) await this.refreshTokens.revokeFamily(row.family_id);
  }

  async me(userId: string) {
    const user = await this.users.findById(userId);
    if (!user) throw new UnauthorizedException();
    return { id: user.id, email: user.email, isAdmin: user.is_admin };
  }

  private async issue(userId: string, email: string, familyId: string) {
    const accessToken = await this.jwt.signAsync({ sub: userId, email });
    const refreshToken = randomBytes(32).toString('base64url');
    const expiresAt = new Date(
      Date.now() + this.env.refreshTtlDays * 86_400_000,
    );
    await this.refreshTokens.insert(
      userId,
      hashToken(refreshToken),
      familyId,
      expiresAt,
    );
    return {
      accessToken,
      refreshToken,
      expiresAt,
      user: { id: userId, email },
    };
  }
}

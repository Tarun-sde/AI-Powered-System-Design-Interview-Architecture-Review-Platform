import type { ConfigType } from '@nestjs/config';
import { JwtService } from '@nestjs/jwt';
import envConfig from '../config/env';
import { RefreshTokensRepository } from './refresh-tokens.repository';
import { UsersRepository } from './users.repository';
export declare class AuthService {
    private readonly users;
    private readonly refreshTokens;
    private readonly jwt;
    private readonly env;
    constructor(users: UsersRepository, refreshTokens: RefreshTokensRepository, jwt: JwtService, env: ConfigType<typeof envConfig>);
    signup(email: string, password: string): Promise<{
        accessToken: string;
        refreshToken: string;
        expiresAt: Date;
        user: {
            id: string;
            email: string;
        };
    }>;
    login(email: string, password: string): Promise<{
        accessToken: string;
        refreshToken: string;
        expiresAt: Date;
        user: {
            id: string;
            email: string;
        };
    }>;
    refresh(rawToken: string | undefined): Promise<{
        accessToken: string;
        refreshToken: string;
        expiresAt: Date;
        user: {
            id: string;
            email: string;
        };
    }>;
    logout(rawToken: string | undefined): Promise<void>;
    me(userId: string): Promise<{
        id: string;
        email: string;
        isAdmin: boolean;
    }>;
    private issue;
}

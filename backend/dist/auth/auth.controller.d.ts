import type { ConfigType } from '@nestjs/config';
import type { Request, Response } from 'express';
import envConfig from '../config/env';
import { AuthService } from './auth.service';
import type { AuthUser } from './current-user.decorator';
import { LoginDto, SignupDto } from './dto';
export declare class AuthController {
    private readonly auth;
    private readonly env;
    constructor(auth: AuthService, env: ConfigType<typeof envConfig>);
    signup(dto: SignupDto, res: Response): Promise<{
        accessToken: string;
        user: unknown;
    }>;
    login(dto: LoginDto, res: Response): Promise<{
        accessToken: string;
        user: unknown;
    }>;
    refresh(req: Request, res: Response): Promise<{
        accessToken: string;
        user: unknown;
    }>;
    logout(req: Request, res: Response): Promise<void>;
    me(user: AuthUser): Promise<{
        id: string;
        email: string;
        isAdmin: boolean;
    }>;
    private respond;
}

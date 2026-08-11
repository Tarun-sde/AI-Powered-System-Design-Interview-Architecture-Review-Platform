"use strict";
var __createBinding = (this && this.__createBinding) || (Object.create ? (function(o, m, k, k2) {
    if (k2 === undefined) k2 = k;
    var desc = Object.getOwnPropertyDescriptor(m, k);
    if (!desc || ("get" in desc ? !m.__esModule : desc.writable || desc.configurable)) {
      desc = { enumerable: true, get: function() { return m[k]; } };
    }
    Object.defineProperty(o, k2, desc);
}) : (function(o, m, k, k2) {
    if (k2 === undefined) k2 = k;
    o[k2] = m[k];
}));
var __setModuleDefault = (this && this.__setModuleDefault) || (Object.create ? (function(o, v) {
    Object.defineProperty(o, "default", { enumerable: true, value: v });
}) : function(o, v) {
    o["default"] = v;
});
var __decorate = (this && this.__decorate) || function (decorators, target, key, desc) {
    var c = arguments.length, r = c < 3 ? target : desc === null ? desc = Object.getOwnPropertyDescriptor(target, key) : desc, d;
    if (typeof Reflect === "object" && typeof Reflect.decorate === "function") r = Reflect.decorate(decorators, target, key, desc);
    else for (var i = decorators.length - 1; i >= 0; i--) if (d = decorators[i]) r = (c < 3 ? d(r) : c > 3 ? d(target, key, r) : d(target, key)) || r;
    return c > 3 && r && Object.defineProperty(target, key, r), r;
};
var __importStar = (this && this.__importStar) || (function () {
    var ownKeys = function(o) {
        ownKeys = Object.getOwnPropertyNames || function (o) {
            var ar = [];
            for (var k in o) if (Object.prototype.hasOwnProperty.call(o, k)) ar[ar.length] = k;
            return ar;
        };
        return ownKeys(o);
    };
    return function (mod) {
        if (mod && mod.__esModule) return mod;
        var result = {};
        if (mod != null) for (var k = ownKeys(mod), i = 0; i < k.length; i++) if (k[i] !== "default") __createBinding(result, mod, k[i]);
        __setModuleDefault(result, mod);
        return result;
    };
})();
var __metadata = (this && this.__metadata) || function (k, v) {
    if (typeof Reflect === "object" && typeof Reflect.metadata === "function") return Reflect.metadata(k, v);
};
var __param = (this && this.__param) || function (paramIndex, decorator) {
    return function (target, key) { decorator(target, key, paramIndex); }
};
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.AuthService = void 0;
const common_1 = require("@nestjs/common");
const jwt_1 = require("@nestjs/jwt");
const argon2 = __importStar(require("argon2"));
const node_crypto_1 = require("node:crypto");
const env_1 = __importDefault(require("../config/env"));
const refresh_tokens_repository_1 = require("./refresh-tokens.repository");
const users_repository_1 = require("./users.repository");
const hashToken = (raw) => (0, node_crypto_1.createHash)('sha256').update(raw).digest('hex');
let dummyHash;
const getDummyHash = () => (dummyHash ??= argon2.hash((0, node_crypto_1.randomBytes)(32).toString('hex')));
let AuthService = class AuthService {
    users;
    refreshTokens;
    jwt;
    env;
    constructor(users, refreshTokens, jwt, env) {
        this.users = users;
        this.refreshTokens = refreshTokens;
        this.jwt = jwt;
        this.env = env;
    }
    async signup(email, password) {
        if (await this.users.findByEmail(email)) {
            throw new common_1.ConflictException('Email already registered');
        }
        const user = await this.users.create(email, await argon2.hash(password));
        return this.issue(user.id, user.email, (0, node_crypto_1.randomUUID)());
    }
    async login(email, password) {
        const user = await this.users.findByEmail(email);
        const ok = await argon2
            .verify(user?.password_hash ?? (await getDummyHash()), password)
            .catch(() => false);
        if (!user || !ok)
            throw new common_1.UnauthorizedException('Invalid credentials');
        return this.issue(user.id, user.email, (0, node_crypto_1.randomUUID)());
    }
    async refresh(rawToken) {
        if (!rawToken)
            throw new common_1.UnauthorizedException('Missing refresh token');
        const row = await this.refreshTokens.findByHash(hashToken(rawToken));
        if (!row || row.revoked_at || row.expires_at < new Date()) {
            throw new common_1.UnauthorizedException('Invalid refresh token');
        }
        if (row.rotated_at) {
            await this.refreshTokens.revokeFamily(row.family_id);
            throw new common_1.UnauthorizedException('Refresh token reuse detected');
        }
        const user = await this.users.findById(row.user_id);
        if (!user)
            throw new common_1.UnauthorizedException('Invalid refresh token');
        await this.refreshTokens.markRotated(row.id);
        return this.issue(user.id, user.email, row.family_id);
    }
    async logout(rawToken) {
        if (!rawToken)
            return;
        const row = await this.refreshTokens.findByHash(hashToken(rawToken));
        if (row)
            await this.refreshTokens.revokeFamily(row.family_id);
    }
    async me(userId) {
        const user = await this.users.findById(userId);
        if (!user)
            throw new common_1.UnauthorizedException();
        return { id: user.id, email: user.email, isAdmin: user.is_admin };
    }
    async issue(userId, email, familyId) {
        const accessToken = await this.jwt.signAsync({ sub: userId, email });
        const refreshToken = (0, node_crypto_1.randomBytes)(32).toString('base64url');
        const expiresAt = new Date(Date.now() + this.env.refreshTtlDays * 86_400_000);
        await this.refreshTokens.insert(userId, hashToken(refreshToken), familyId, expiresAt);
        return {
            accessToken,
            refreshToken,
            expiresAt,
            user: { id: userId, email },
        };
    }
};
exports.AuthService = AuthService;
exports.AuthService = AuthService = __decorate([
    (0, common_1.Injectable)(),
    __param(3, (0, common_1.Inject)(env_1.default.KEY)),
    __metadata("design:paramtypes", [users_repository_1.UsersRepository,
        refresh_tokens_repository_1.RefreshTokensRepository,
        jwt_1.JwtService, void 0])
], AuthService);
//# sourceMappingURL=auth.service.js.map
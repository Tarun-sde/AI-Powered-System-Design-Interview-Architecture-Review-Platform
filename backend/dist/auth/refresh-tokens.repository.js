"use strict";
var __decorate = (this && this.__decorate) || function (decorators, target, key, desc) {
    var c = arguments.length, r = c < 3 ? target : desc === null ? desc = Object.getOwnPropertyDescriptor(target, key) : desc, d;
    if (typeof Reflect === "object" && typeof Reflect.decorate === "function") r = Reflect.decorate(decorators, target, key, desc);
    else for (var i = decorators.length - 1; i >= 0; i--) if (d = decorators[i]) r = (c < 3 ? d(r) : c > 3 ? d(target, key, r) : d(target, key)) || r;
    return c > 3 && r && Object.defineProperty(target, key, r), r;
};
var __metadata = (this && this.__metadata) || function (k, v) {
    if (typeof Reflect === "object" && typeof Reflect.metadata === "function") return Reflect.metadata(k, v);
};
var __param = (this && this.__param) || function (paramIndex, decorator) {
    return function (target, key) { decorator(target, key, paramIndex); }
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.RefreshTokensRepository = void 0;
const common_1 = require("@nestjs/common");
const pg_1 = require("pg");
const db_token_1 = require("../db/db.token");
let RefreshTokensRepository = class RefreshTokensRepository {
    db;
    constructor(db) {
        this.db = db;
    }
    findByHash(hash) {
        return this.db
            .query('select * from refresh_tokens where token_hash = $1', [hash])
            .then((r) => r.rows[0]);
    }
    insert(userId, hash, familyId, expiresAt) {
        return this.db.query('insert into refresh_tokens (user_id, token_hash, family_id, expires_at) values ($1, $2, $3, $4)', [userId, hash, familyId, expiresAt]);
    }
    markRotated(id) {
        return this.db.query('update refresh_tokens set rotated_at = now() where id = $1', [id]);
    }
    revokeFamily(familyId) {
        return this.db.query('update refresh_tokens set revoked_at = now() where family_id = $1 and revoked_at is null', [familyId]);
    }
};
exports.RefreshTokensRepository = RefreshTokensRepository;
exports.RefreshTokensRepository = RefreshTokensRepository = __decorate([
    (0, common_1.Injectable)(),
    __param(0, (0, common_1.Inject)(db_token_1.DB)),
    __metadata("design:paramtypes", [pg_1.Pool])
], RefreshTokensRepository);
//# sourceMappingURL=refresh-tokens.repository.js.map
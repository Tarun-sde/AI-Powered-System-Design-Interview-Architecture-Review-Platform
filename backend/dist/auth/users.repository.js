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
exports.UsersRepository = void 0;
const common_1 = require("@nestjs/common");
const pg_1 = require("pg");
const db_token_1 = require("../db/db.token");
let UsersRepository = class UsersRepository {
    db;
    constructor(db) {
        this.db = db;
    }
    findByEmail(email) {
        return this.db
            .query('select * from users where lower(email) = lower($1)', [
            email,
        ])
            .then((r) => r.rows[0]);
    }
    findById(id) {
        return this.db
            .query('select * from users where id = $1', [id])
            .then((r) => r.rows[0]);
    }
    create(email, passwordHash) {
        return this.db
            .query('insert into users (email, password_hash) values ($1, $2) returning *', [email.toLowerCase(), passwordHash])
            .then((r) => r.rows[0]);
    }
};
exports.UsersRepository = UsersRepository;
exports.UsersRepository = UsersRepository = __decorate([
    (0, common_1.Injectable)(),
    __param(0, (0, common_1.Inject)(db_token_1.DB)),
    __metadata("design:paramtypes", [pg_1.Pool])
], UsersRepository);
//# sourceMappingURL=users.repository.js.map
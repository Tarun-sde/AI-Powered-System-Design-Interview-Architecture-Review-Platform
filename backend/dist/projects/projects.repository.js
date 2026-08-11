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
exports.ProjectsRepository = void 0;
const common_1 = require("@nestjs/common");
const pg_1 = require("pg");
const db_token_1 = require("../db/db.token");
let ProjectsRepository = class ProjectsRepository {
    db;
    constructor(db) {
        this.db = db;
    }
    listByUser(userId) {
        return this.db
            .query('select * from projects where user_id = $1 order by updated_at desc', [userId])
            .then((r) => r.rows);
    }
    findOwned(id, userId) {
        return this.db
            .query('select * from projects where id = $1 and user_id = $2', [
            id,
            userId,
        ])
            .then((r) => r.rows[0]);
    }
    create(userId, name, description) {
        return this.db
            .query('insert into projects (user_id, name, description) values ($1, $2, $3) returning *', [userId, name, description])
            .then((r) => r.rows[0]);
    }
    update(id, userId, fields) {
        return this.db
            .query(`update projects
            set name = coalesce($3, name),
                description = coalesce($4, description),
                updated_at = now()
          where id = $1 and user_id = $2
          returning *`, [id, userId, fields.name ?? null, fields.description ?? null])
            .then((r) => r.rows[0]);
    }
    delete(id, userId) {
        return this.db
            .query('delete from projects where id = $1 and user_id = $2', [
            id,
            userId,
        ])
            .then((r) => r.rowCount ?? 0);
    }
};
exports.ProjectsRepository = ProjectsRepository;
exports.ProjectsRepository = ProjectsRepository = __decorate([
    (0, common_1.Injectable)(),
    __param(0, (0, common_1.Inject)(db_token_1.DB)),
    __metadata("design:paramtypes", [pg_1.Pool])
], ProjectsRepository);
//# sourceMappingURL=projects.repository.js.map
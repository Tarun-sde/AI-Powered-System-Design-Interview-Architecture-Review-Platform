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
exports.DiagramsRepository = void 0;
const common_1 = require("@nestjs/common");
const pg_1 = require("pg");
const db_token_1 = require("../db/db.token");
let DiagramsRepository = class DiagramsRepository {
    db;
    constructor(db) {
        this.db = db;
    }
    listByProject(projectId, userId) {
        return this.db
            .query(`select d.* from diagrams d
           join projects p on p.id = d.project_id
          where d.project_id = $1 and p.user_id = $2
          order by d.updated_at desc`, [projectId, userId])
            .then((r) => r.rows);
    }
    findOwned(id, userId) {
        return this.db
            .query(`select d.* from diagrams d
           join projects p on p.id = d.project_id
          where d.id = $1 and p.user_id = $2`, [id, userId])
            .then((r) => r.rows[0]);
    }
    create(projectId, name) {
        return this.db
            .query('insert into diagrams (project_id, name) values ($1, $2) returning *', [projectId, name])
            .then((r) => r.rows[0]);
    }
    update(id, userId, fields) {
        return this.db
            .query(`update diagrams d
            set name = coalesce($3, d.name),
                graph = coalesce($4::jsonb, d.graph),
                updated_at = now()
           from projects p
          where d.project_id = p.id and d.id = $1 and p.user_id = $2
          returning d.*`, [
            id,
            userId,
            fields.name ?? null,
            fields.graph ? JSON.stringify(fields.graph) : null,
        ])
            .then((r) => r.rows[0]);
    }
    delete(id, userId) {
        return this.db
            .query(`delete from diagrams d
          using projects p
          where d.project_id = p.id and d.id = $1 and p.user_id = $2`, [id, userId])
            .then((r) => r.rowCount ?? 0);
    }
};
exports.DiagramsRepository = DiagramsRepository;
exports.DiagramsRepository = DiagramsRepository = __decorate([
    (0, common_1.Injectable)(),
    __param(0, (0, common_1.Inject)(db_token_1.DB)),
    __metadata("design:paramtypes", [pg_1.Pool])
], DiagramsRepository);
//# sourceMappingURL=diagrams.repository.js.map
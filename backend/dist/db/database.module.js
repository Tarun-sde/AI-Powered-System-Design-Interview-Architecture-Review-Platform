"use strict";
var __decorate = (this && this.__decorate) || function (decorators, target, key, desc) {
    var c = arguments.length, r = c < 3 ? target : desc === null ? desc = Object.getOwnPropertyDescriptor(target, key) : desc, d;
    if (typeof Reflect === "object" && typeof Reflect.decorate === "function") r = Reflect.decorate(decorators, target, key, desc);
    else for (var i = decorators.length - 1; i >= 0; i--) if (d = decorators[i]) r = (c < 3 ? d(r) : c > 3 ? d(target, key, r) : d(target, key)) || r;
    return c > 3 && r && Object.defineProperty(target, key, r), r;
};
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.DatabaseModule = void 0;
const common_1 = require("@nestjs/common");
const config_1 = require("@nestjs/config");
const pg_1 = require("pg");
const env_1 = __importDefault(require("../config/env"));
const validation_1 = require("../config/validation");
const db_token_1 = require("./db.token");
let DatabaseModule = class DatabaseModule {
};
exports.DatabaseModule = DatabaseModule;
exports.DatabaseModule = DatabaseModule = __decorate([
    (0, common_1.Global)(),
    (0, common_1.Module)({
        imports: [
            config_1.ConfigModule.forRoot({
                isGlobal: true,
                load: [env_1.default],
                validate: validation_1.validate,
            }),
        ],
        providers: [
            {
                provide: db_token_1.DB,
                inject: [env_1.default.KEY],
                useFactory: (env) => {
                    const pool = new pg_1.Pool({ connectionString: env.databaseUrl });
                    pool.on('error', (err) => {
                        console.error('pg pool idle client error', err);
                    });
                    return pool;
                },
            },
        ],
        exports: [db_token_1.DB],
    })
], DatabaseModule);
//# sourceMappingURL=database.module.js.map
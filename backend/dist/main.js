"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
const common_1 = require("@nestjs/common");
const core_1 = require("@nestjs/core");
const swagger_1 = require("@nestjs/swagger");
const cookie_parser_1 = __importDefault(require("cookie-parser"));
const express_1 = require("express");
const nestjs_pino_1 = require("nestjs-pino");
const app_module_1 = require("./app.module");
const env_1 = __importDefault(require("./config/env"));
async function bootstrap() {
    const app = await core_1.NestFactory.create(app_module_1.AppModule, { bufferLogs: true });
    app.useLogger(app.get(nestjs_pino_1.Logger));
    const env = app.get(env_1.default.KEY);
    app.setGlobalPrefix('api', { exclude: ['health', 'health/ready'] });
    app.use((0, express_1.json)({ limit: '2mb' }));
    app.use((0, cookie_parser_1.default)());
    app.useGlobalPipes(new common_1.ValidationPipe({
        whitelist: true,
        forbidNonWhitelisted: true,
        transform: true,
    }));
    app.enableCors({ origin: env.corsOrigin, credentials: true });
    const config = new swagger_1.DocumentBuilder()
        .setTitle('SystemDojo API')
        .setDescription('System design practice tool — Phase 1')
        .setVersion('0.1.0')
        .addBearerAuth()
        .build();
    swagger_1.SwaggerModule.setup('api/docs', app, swagger_1.SwaggerModule.createDocument(app, config));
    await app.listen(env.port, '0.0.0.0');
}
void bootstrap();
//# sourceMappingURL=main.js.map
import { ValidationPipe } from '@nestjs/common';
import { NestFactory } from '@nestjs/core';
import { DocumentBuilder, SwaggerModule } from '@nestjs/swagger';
import cookieParser from 'cookie-parser';
import { json } from 'express';
import { Logger } from 'nestjs-pino';
import { AppModule } from './app.module';
import envConfig from './config/env';

async function bootstrap() {
  const app = await NestFactory.create(AppModule, { bufferLogs: true });
  app.useLogger(app.get(Logger));

  const env = app.get<ReturnType<typeof envConfig>>(envConfig.KEY);

  app.setGlobalPrefix('api', { exclude: ['health', 'health/ready'] });
  // A pathological React Flow graph is the obvious Phase 1 DoS vector, so the
  // body cap is explicit rather than express's 100kb default.
  app.use(json({ limit: '2mb' }));
  app.use(cookieParser());
  app.useGlobalPipes(
    new ValidationPipe({
      whitelist: true,
      forbidNonWhitelisted: true,
      transform: true,
    }),
  );
  app.enableCors({ origin: env.corsOrigin, credentials: true });

  const config = new DocumentBuilder()
    .setTitle('SystemDojo API')
    .setDescription('System design practice tool — Phase 1')
    .setVersion('0.1.0')
    .addBearerAuth()
    .build();
  SwaggerModule.setup(
    'api/docs',
    app,
    SwaggerModule.createDocument(app, config),
  );

  await app.listen(env.port, '0.0.0.0');
}

void bootstrap();

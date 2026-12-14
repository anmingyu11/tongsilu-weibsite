import 'reflect-metadata';
import { Logger, ValidationPipe } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { NestFactory } from '@nestjs/core';
import { AppModule } from './app.module';
import { AllExceptionsFilter } from './common/all-exceptions.filter';
import { validationExceptionFactory } from './common/validation';
import {
  DEFAULT_ADMIN_TOKEN,
  DEFAULT_CORS_ORIGINS,
  DEFAULT_PORT,
} from './config/env';

async function bootstrap(): Promise<void> {
  const app = await NestFactory.create(AppModule);
  const config = app.get(ConfigService);

  const port = Number(config.get<string>('PORT') ?? DEFAULT_PORT);
  const adminToken = config.get<string>('ADMIN_TOKEN') || DEFAULT_ADMIN_TOKEN;
  const origins = String(
    config.get<string>('CORS_ORIGINS') ?? DEFAULT_CORS_ORIGINS,
  )
    .split(',')
    .map((origin) => origin.trim())
    .filter(Boolean);

  // CORS：默认允许 http://localhost:3300 / http://127.0.0.1:3300（可用 CORS_ORIGINS 覆盖）
  // 允许 Content-Type 与 x-admin-token；暴露 Retry-After 便于前端处理 429。
  app.enableCors({
    origin: origins,
    methods: ['GET', 'POST', 'PATCH', 'OPTIONS'],
    allowedHeaders: ['Content-Type', 'Accept', 'Authorization', 'x-admin-token'],
    exposedHeaders: ['Retry-After'],
    credentials: true,
    maxAge: 600,
  });

  // Base URL：http://localhost:3002/api/v1（契约）
  app.setGlobalPrefix('api/v1');

  app.useGlobalPipes(
    new ValidationPipe({
      whitelist: true,
      forbidNonWhitelisted: false,
      transform: true,
      stopAtFirstError: false,
      // 不回显请求值，避免把表单内容写进日志
      validationError: { target: false, value: false },
      exceptionFactory: validationExceptionFactory,
    }),
  );
  app.useGlobalFilters(new AllExceptionsFilter());

  // 位于本地反向代理之后时，Express 的 req.ip 取 X-Forwarded-For
  app.getHttpAdapter().getInstance().set('trust proxy', 1);
  app.enableShutdownHooks();

  await app.listen(port, '0.0.0.0');

  const logger = new Logger('Bootstrap');
  logger.log(`tongsilu-backend 已启动: http://localhost:${port}/api/v1`);
  logger.log(`健康检查: http://localhost:${port}/api/v1/health`);
  logger.log(`CORS 允许来源: ${origins.join(', ')}`);
  logger.log(
    `管理接口鉴权头: x-admin-token（ADMIN_TOKEN ${adminToken === DEFAULT_ADMIN_TOKEN ? '为本地默认值' : '来自环境变量'}）`,
  );
}

bootstrap().catch((error: unknown) => {
  const logger = new Logger('Bootstrap');
  logger.error(
    `启动失败: ${error instanceof Error ? (error.stack ?? error.message) : String(error)}`,
  );
  process.exit(1);
});

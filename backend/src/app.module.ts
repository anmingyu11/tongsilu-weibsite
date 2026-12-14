import { Module } from '@nestjs/common';
import { ConfigModule } from '@nestjs/config';
import { ApplicationsModule } from './applications/applications.module';
import {
  ENV_FILE_PATHS,
  validateEnv,
} from './config/env';
import { HealthModule } from './health/health.module';
import { MetaModule } from './meta/meta.module';
import { PrismaModule } from './prisma/prisma.module';

@Module({
  imports: [
    ConfigModule.forRoot({
      isGlobal: true,
      cache: true,
      envFilePath: ENV_FILE_PATHS,
      validate: validateEnv,
    }),
    PrismaModule,
    HealthModule,
    MetaModule,
    ApplicationsModule,
  ],
})
export class AppModule {}

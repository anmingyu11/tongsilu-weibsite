import { Controller, Get, Res } from '@nestjs/common';
import type { Response } from 'express';
import { PrismaService } from '../prisma/prisma.service';

const SERVICE_NAME = 'tongsilu-backend';
const SERVICE_VERSION = '0.1.0';

export interface HealthResponse {
  status: 'ok' | 'degraded';
  service: string;
  version: string;
  database: 'up' | 'down';
  timestamp: string;
}

/**
 * GET /health（契约 §1，无需鉴权）。
 * 数据库可用：200 + status=ok / database=up；
 * 数据库不可用：503 + status=degraded / database=down。
 */
@Controller('health')
export class HealthController {
  constructor(private readonly prisma: PrismaService) {}

  @Get()
  async check(
    @Res({ passthrough: true }) response: Response,
  ): Promise<HealthResponse> {
    let databaseUp = false;
    try {
      await this.prisma.$queryRaw`SELECT 1`;
      databaseUp = true;
    } catch {
      databaseUp = false;
    }

    response.status(databaseUp ? 200 : 503);
    return {
      status: databaseUp ? 'ok' : 'degraded',
      service: SERVICE_NAME,
      version: SERVICE_VERSION,
      database: databaseUp ? 'up' : 'down',
      timestamp: new Date().toISOString(),
    };
  }
}

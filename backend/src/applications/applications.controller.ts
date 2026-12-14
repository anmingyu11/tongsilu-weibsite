import {
  Body,
  Controller,
  HttpException,
  HttpStatus,
  Post,
  Req,
  Res,
} from '@nestjs/common';
import type { Request, Response } from 'express';
import { getClientIp, getUserAgent } from '../common/client-ip';
import { validationException } from '../common/validation';
import { MESSAGES } from './application.constants';
import type { ApplicationCreatedDto } from './application.mapper';
import { ApplicationsService } from './applications.service';
import { CreateApplicationDto } from './dto/create-application.dto';
import { RateLimitService } from './rate-limit.service';

/**
 * 公开接口：POST /applications（契约 §3，无需鉴权）。
 *
 * 处理顺序：ValidationPipe（字段校验/trim/whitelist）→ 蜜罐检查 → 按 IP 限流 → 入库。
 * - 蜜罐非空：400，errors: [{ field: "website" }]；不落库、不占限流额度；
 * - 校验失败：400，不占限流额度；
 * - 限流超限：429 + Retry-After（秒），不落库。
 */
@Controller('applications')
export class ApplicationsController {
  constructor(
    private readonly applicationsService: ApplicationsService,
    private readonly rateLimitService: RateLimitService,
  ) {}

  @Post()
  async create(
    @Body() dto: CreateApplicationDto,
    @Req() request: Request,
    @Res({ passthrough: true }) response: Response,
  ): Promise<ApplicationCreatedDto> {
    // 蜜罐字段必须为空（契约 §3）
    if (typeof dto.website === 'string' && dto.website.length > 0) {
      throw validationException([
        { field: 'website', message: MESSAGES.website },
      ]);
    }

    const ip = getClientIp(request);
    const userAgent = getUserAgent(request);
    const limit = this.rateLimitService.consume(ip);
    if (!limit.allowed) {
      response.setHeader('Retry-After', String(limit.retryAfterSeconds));
      throw new HttpException(
        {
          statusCode: HttpStatus.TOO_MANY_REQUESTS,
          message: 'Too many requests. Please try again later.',
        },
        HttpStatus.TOO_MANY_REQUESTS,
      );
    }

    return this.applicationsService.create(dto, { ip, userAgent });
  }
}

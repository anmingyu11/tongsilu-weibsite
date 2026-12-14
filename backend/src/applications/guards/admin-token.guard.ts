import {
  CanActivate,
  ExecutionContext,
  Injectable,
  UnauthorizedException,
} from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { timingSafeEqual } from 'node:crypto';
import type { Request } from 'express';

const DEFAULT_ADMIN_TOKEN = 'tongsilu-admin-dev';

function tokensMatch(provided: string, expected: string): boolean {
  const a = Buffer.from(provided, 'utf8');
  const b = Buffer.from(expected, 'utf8');
  if (a.length !== b.length) {
    return false;
  }
  return timingSafeEqual(a, b);
}

/**
 * 管理接口鉴权：请求头 x-admin-token 必须等于 ADMIN_TOKEN（本地默认 tongsilu-admin-dev）。
 * 缺失/错误 → 401（契约 §4）。
 */
@Injectable()
export class AdminTokenGuard implements CanActivate {
  constructor(private readonly config: ConfigService) {}

  canActivate(context: ExecutionContext): boolean {
    const request = context.switchToHttp().getRequest<Request>();
    const raw = request.headers['x-admin-token'];
    const provided = Array.isArray(raw) ? raw[0] : raw;
    const expected =
      this.config.get<string>('ADMIN_TOKEN')?.trim() || DEFAULT_ADMIN_TOKEN;

    if (typeof provided !== 'string' || provided.length === 0) {
      throw new UnauthorizedException({
        statusCode: 401,
        message: 'Unauthorized: missing x-admin-token header',
      });
    }
    if (!tokensMatch(provided, expected)) {
      throw new UnauthorizedException({
        statusCode: 401,
        message: 'Unauthorized: invalid x-admin-token',
      });
    }
    return true;
  }
}

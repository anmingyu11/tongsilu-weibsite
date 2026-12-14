import {
  ArgumentsHost,
  Catch,
  ExceptionFilter,
  HttpException,
  HttpStatus,
  Logger,
} from '@nestjs/common';
import type { Response } from 'express';

type LooseError = {
  status?: unknown;
  statusCode?: unknown;
  message?: unknown;
};

/**
 * 统一错误响应为 JSON：
 * - HttpException（含 ValidationPipe 的 400 errors、401、404、429）→ 保留契约结构，
 *   去掉 Nest 默认的 error 字段；
 * - body-parser 等 Express 层错误（非法 JSON / 请求体过大）→ 4xx JSON；
 * - 其他未预期错误 → 记录日志，返回 500 { statusCode, message }，不泄露堆栈。
 */
@Catch()
export class AllExceptionsFilter implements ExceptionFilter {
  private readonly logger = new Logger(AllExceptionsFilter.name);

  catch(exception: unknown, host: ArgumentsHost): void {
    const response = host.switchToHttp().getResponse<Response>();
    if (response.headersSent) {
      return;
    }

    if (exception instanceof HttpException) {
      const status = exception.getStatus();
      const payload = exception.getResponse();

      if (typeof payload === 'object' && payload !== null) {
        const body: Record<string, unknown> = {
          ...(payload as Record<string, unknown>),
        };
        delete body.error;
        if (typeof body.statusCode !== 'number') {
          body.statusCode = status;
        }
        if (body.message === undefined) {
          body.message = exception.message;
        }
        response.status(status).json(body);
        return;
      }

      response.status(status).json({
        statusCode: status,
        message:
          typeof payload === 'string' && payload.length > 0
            ? payload
            : exception.message,
      });
      return;
    }

    // Express/body-parser 抛出的非 HttpException（如 JSON 解析失败、PayloadTooLarge）
    const candidate = (exception ?? {}) as LooseError;
    const rawStatus =
      typeof candidate.status === 'number'
        ? candidate.status
        : typeof candidate.statusCode === 'number'
          ? candidate.statusCode
          : HttpStatus.INTERNAL_SERVER_ERROR;

    if (rawStatus >= 400 && rawStatus < 500) {
      let message = 'Bad request';
      if (rawStatus === 400) {
        message = 'Invalid request body';
      } else if (rawStatus === 413) {
        message = 'Request body too large';
      } else if (typeof candidate.message === 'string' && candidate.message) {
        message = candidate.message;
      }
      response.status(rawStatus).json({ statusCode: rawStatus, message });
      return;
    }

    this.logger.error(
      exception instanceof Error
        ? (exception.stack ?? exception.message)
        : String(exception),
    );
    response.status(HttpStatus.INTERNAL_SERVER_ERROR).json({
      statusCode: HttpStatus.INTERNAL_SERVER_ERROR,
      message: 'Internal server error',
    });
  }
}

import { BadRequestException } from '@nestjs/common';
import type { ValidationError } from '@nestjs/common';

export interface FieldError {
  field: string;
  message: string;
}

/**
 * 契约统一的校验错误体：
 * { statusCode: 400, message: "Validation failed", errors: [{ field, message }] }
 */
export function validationException(errors: FieldError[]): BadRequestException {
  return new BadRequestException({
    statusCode: 400,
    message: 'Validation failed',
    errors,
  });
}

/**
 * ValidationPipe 的 exceptionFactory：把 class-validator 的嵌套结果压平成
 * 契约要求的 { field, message } 数组；每个字段只保留一条错误。
 */
export function validationExceptionFactory(
  errors: ValidationError[],
): BadRequestException {
  const fieldErrors: FieldError[] = [];
  const seen = new Set<string>();

  const walk = (error: ValidationError, parentPath: string): void => {
    const path = parentPath
      ? `${parentPath}.${error.property}`
      : error.property || 'body';
    if (error.constraints) {
      const message = Object.values(error.constraints).find(
        (value): value is string => typeof value === 'string' && value.length > 0,
      );
      if (!seen.has(path)) {
        seen.add(path);
        fieldErrors.push({
          field: path,
          message: message ?? 'Invalid value',
        });
      }
    }
    for (const child of error.children ?? []) {
      walk(child, path);
    }
  };

  for (const error of errors) {
    walk(error, '');
  }

  if (fieldErrors.length === 0) {
    fieldErrors.push({ field: 'body', message: 'Invalid request body' });
  }

  return validationException(fieldErrors);
}

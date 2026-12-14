import { IsIn, IsString, MaxLength, ValidateIf } from 'class-validator';
import { Trim } from '../../common/trim.decorator';
import {
  LIMITS,
  MESSAGES,
  STATUSES,
  type StatusCode,
} from '../application.constants';

/**
 * PATCH /applications/:id 请求体（契约 §6）。
 * 至少提供 status / adminNote 之一（由 service 校验，缺失 → 400 errors）。
 * 字段存在时必须是合法值：显式 null 也视为非法（ValidateIf 仅跳过 undefined）。
 */
export class UpdateApplicationDto {
  @Trim()
  @ValidateIf((_object: unknown, value: unknown) => value !== undefined)
  @IsIn(STATUSES, { message: MESSAGES.status })
  status?: StatusCode;

  @Trim()
  @ValidateIf((_object: unknown, value: unknown) => value !== undefined)
  @IsString({ message: MESSAGES.adminNote })
  @MaxLength(LIMITS.adminNoteMax, { message: MESSAGES.adminNote })
  adminNote?: string;
}

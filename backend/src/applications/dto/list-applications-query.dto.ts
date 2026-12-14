import { Type } from 'class-transformer';
import {
  IsIn,
  IsInt,
  IsOptional,
  IsString,
  MaxLength,
  Min,
} from 'class-validator';
import { Trim } from '../../common/trim.decorator';
import {
  INTENTS,
  MESSAGES,
  SITES,
  STATUSES,
  type IntentCode,
  type SiteCode,
  type StatusCode,
} from '../application.constants';

/** GET /applications 查询参数（契约 §4）。全部可选。 */
export class ListApplicationsQueryDto {
  @Trim()
  @IsOptional()
  @IsIn(SITES, { message: MESSAGES.listSite })
  site?: SiteCode;

  @Trim()
  @IsOptional()
  @IsIn(INTENTS, { message: MESSAGES.listIntent })
  intent?: IntentCode;

  @Trim()
  @IsOptional()
  @IsIn(STATUSES, { message: MESSAGES.listStatus })
  status?: StatusCode;

  /** 模糊搜索 company / contactName / email / phone / reference；trim 后为空视为不过滤 */
  @Trim()
  @IsOptional()
  @IsString({ message: MESSAGES.q })
  @MaxLength(200, { message: MESSAGES.q })
  q?: string;

  @IsOptional()
  @Type(() => Number)
  @IsInt({ message: MESSAGES.page })
  @Min(1, { message: MESSAGES.page })
  page?: number;

  /** 默认 20；大于 100 时按 100 处理（service 中 clamp） */
  @IsOptional()
  @Type(() => Number)
  @IsInt({ message: MESSAGES.pageSize })
  @Min(1, { message: MESSAGES.pageSize })
  pageSize?: number;
}

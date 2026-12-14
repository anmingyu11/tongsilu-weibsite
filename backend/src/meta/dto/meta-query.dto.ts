import { IsIn } from 'class-validator';
import { Trim } from '../../common/trim.decorator';
import {
  MESSAGES,
  SITES,
  type SiteCode,
} from '../../applications/application.constants';

/** GET /meta/categories?site=cn|en（契约 §2） */
export class MetaQueryDto {
  @Trim()
  @IsIn(SITES, { message: MESSAGES.site })
  site!: SiteCode;
}

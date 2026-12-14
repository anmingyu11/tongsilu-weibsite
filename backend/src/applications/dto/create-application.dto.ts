import { Transform } from 'class-transformer';
import {
  ArrayMaxSize,
  ArrayMinSize,
  Equals,
  IsArray,
  IsBoolean,
  IsEmail,
  IsIn,
  IsOptional,
  Length,
  MaxLength,
} from 'class-validator';
import { Trim, TrimEach } from '../../common/trim.decorator';
import { IsPhone, PHONE_MESSAGE } from '../../common/validators';
import {
  BUSINESS_TYPES,
  INTENTS,
  LIMITS,
  LOCALES,
  MESSAGES,
  SITES,
  type BusinessTypeCode,
  type IntentCode,
  type LocaleCode,
  type SiteCode,
} from '../application.constants';

/**
 * POST /applications 请求体（契约 §3）。
 * - 所有字符串先 trim 再校验；
 * - 必填项缺失/类型错误/长度/格式错误统一由 ValidationPipe 转成字段级 errors；
 * - categories 的“是否属于该站点”需要在 service 中查库校验；
 * - website 为蜜罐字段：DTO 只做类型/长度，非空判断在 controller（校验通过后）进行。
 */
export class CreateApplicationDto {
  @Trim()
  @IsIn(SITES, { message: MESSAGES.site })
  site!: SiteCode;

  @Trim()
  @IsOptional()
  @IsIn(INTENTS, { message: MESSAGES.intent })
  intent?: IntentCode;

  @Trim()
  @Length(LIMITS.companyMin, LIMITS.companyMax, { message: MESSAGES.company })
  company!: string;

  @Trim()
  @Length(LIMITS.contactNameMin, LIMITS.contactNameMax, {
    message: MESSAGES.contactName,
  })
  contactName!: string;

  @Trim()
  @IsEmail({}, { message: MESSAGES.email })
  @MaxLength(LIMITS.emailMax, { message: MESSAGES.email })
  email!: string;

  @Trim()
  @IsPhone({ message: PHONE_MESSAGE })
  phone!: string;

  @Trim()
  @Length(LIMITS.locationMin, LIMITS.locationMax, { message: MESSAGES.location })
  location!: string;

  @Trim()
  @IsIn(BUSINESS_TYPES, { message: MESSAGES.businessType })
  businessType!: BusinessTypeCode;

  @TrimEach()
  @IsArray({ message: MESSAGES.categories })
  @ArrayMinSize(LIMITS.categoriesMin, { message: MESSAGES.categories })
  @ArrayMaxSize(LIMITS.categoriesMax, { message: MESSAGES.categories })
  categories!: string[];

  @Trim()
  @IsOptional()
  @MaxLength(LIMITS.volumeMax, { message: MESSAGES.volume })
  volume?: string;

  @Trim()
  @Length(LIMITS.messageMin, LIMITS.messageMax, { message: MESSAGES.message })
  message!: string;

  @IsBoolean({ message: MESSAGES.consent })
  @Equals(true, { message: MESSAGES.consent })
  consent!: boolean;

  @Trim()
  @IsOptional()
  @IsIn(LOCALES, { message: MESSAGES.locale })
  locale?: LocaleCode;

  @Trim()
  @IsOptional()
  @MaxLength(LIMITS.sourcePathMax, { message: MESSAGES.sourcePath })
  sourcePath?: string;

  /** 蜜罐字段：正常用户留空；非空 → 400（errors: [{ field: "website", ... }]），不落库、不占限流额度 */
  @Transform(({ value }: { value: unknown }) =>
    typeof value === 'string' ? value.trim() : value,
  )
  @IsOptional()
  @MaxLength(LIMITS.websiteMax, { message: MESSAGES.website })
  website?: string;
}

import {
  Injectable,
  InternalServerErrorException,
  NotFoundException,
} from '@nestjs/common';
import { Prisma } from '@prisma/client';
import { validationException } from '../common/validation';
import { FeishuNotifyService } from '../notifications/feishu-notify.service';
import { PrismaService } from '../prisma/prisma.service';
import {
  DEFAULT_INTENT,
  DEFAULT_LOCALE_FOR_SITE,
  DEFAULT_PAGE,
  DEFAULT_PAGE_SIZE,
  DEFAULT_STATUS,
  LIMITS,
  MAX_PAGE_SIZE,
  MESSAGES,
  type SiteCode,
} from './application.constants';
import {
  toApplicationCreatedDto,
  toApplicationDetailDto,
  toApplicationDto,
  type ApplicationCreatedDto,
  type ApplicationDetailDto,
  type ApplicationDto,
} from './application.mapper';
import type { CreateApplicationDto } from './dto/create-application.dto';
import type { ListApplicationsQueryDto } from './dto/list-applications-query.dto';
import type { UpdateApplicationDto } from './dto/update-application.dto';
import { generateReference } from './reference';

const MAX_REFERENCE_ATTEMPTS = 8;

export interface CreateApplicationMeta {
  ip: string;
  userAgent: string;
}

export interface ApplicationListResult {
  items: ApplicationDto[];
  total: number;
  page: number;
  pageSize: number;
}

/** 入库用的 slug 数组 + 通知用的展示名（按站点取中文名或英文名） */
interface NormalizedCategories {
  slugs: string[];
  labels: string[];
}

function isUniqueViolation(error: unknown): boolean {
  return (
    error instanceof Prisma.PrismaClientKnownRequestError &&
    error.code === 'P2002'
  );
}

function isRecordNotFound(error: unknown): boolean {
  return (
    error instanceof Prisma.PrismaClientKnownRequestError &&
    error.code === 'P2025'
  );
}

function notFoundException(): NotFoundException {
  return new NotFoundException({
    statusCode: 404,
    message: 'Application not found',
  });
}

@Injectable()
export class ApplicationsService {
  constructor(
    private readonly prisma: PrismaService,
    private readonly feishuNotify: FeishuNotifyService,
  ) {}

  /**
   * 入库一条申请。调用前已完成字段校验、蜜罐检查与限流。
   * reference 由“唯一约束 + 冲突重试”保证唯一。
   */
  async create(
    dto: CreateApplicationDto,
    meta: CreateApplicationMeta,
  ): Promise<ApplicationCreatedDto> {
    const site = dto.site;
    const intent = dto.intent ?? DEFAULT_INTENT;
    const locale = dto.locale ?? DEFAULT_LOCALE_FOR_SITE[site];
    const { slugs: categories, labels: categoryLabels } =
      await this.normalizeCategories(site, dto.categories);
    const now = new Date();

    const baseData = {
      site,
      intent,
      company: dto.company,
      contactName: dto.contactName,
      email: dto.email,
      phone: dto.phone,
      location: dto.location,
      businessType: dto.businessType,
      categories,
      volume: dto.volume ?? '',
      message: dto.message,
      consent: dto.consent,
      status: DEFAULT_STATUS,
      adminNote: '',
      locale,
      sourcePath: dto.sourcePath ?? '',
      ip: meta.ip,
      userAgent: meta.userAgent,
    };

    for (let attempt = 0; attempt < MAX_REFERENCE_ATTEMPTS; attempt += 1) {
      const reference = generateReference(now);
      try {
        const row = await this.prisma.application.create({
          data: { ...baseData, reference },
        });
        // 入库成功后推送飞书群（fire-and-forget：失败只记日志，不影响 201）
        this.feishuNotify.notify({
          reference: row.reference,
          site,
          intent,
          company: row.company,
          contactName: row.contactName,
          email: row.email,
          phone: row.phone,
          location: row.location,
          businessType: row.businessType,
          categories: categoryLabels,
          volume: row.volume,
          message: row.message,
          createdAt: row.createdAt,
        });
        return toApplicationCreatedDto(row);
      } catch (error) {
        // 极小概率撞到当天已有 reference：换一个后缀重试（唯一约束兜底）
        if (isUniqueViolation(error)) {
          continue;
        }
        throw error;
      }
    }

    throw new InternalServerErrorException({
      statusCode: 500,
      message: 'Could not allocate a unique reference, please retry',
    });
  }

  /** 管理列表：过滤 + 模糊搜索 + 分页，按 createdAt 倒序（契约 §4） */
  async list(query: ListApplicationsQueryDto): Promise<ApplicationListResult> {
    const where: Prisma.ApplicationWhereInput = {};
    if (query.site) {
      where.site = query.site;
    }
    if (query.intent) {
      where.intent = query.intent;
    }
    if (query.status) {
      where.status = query.status;
    }

    const keyword = query.q?.trim();
    if (keyword) {
      where.OR = [
        { company: { contains: keyword, mode: 'insensitive' } },
        { contactName: { contains: keyword, mode: 'insensitive' } },
        { email: { contains: keyword, mode: 'insensitive' } },
        { phone: { contains: keyword, mode: 'insensitive' } },
        { reference: { contains: keyword, mode: 'insensitive' } },
      ];
    }

    const page = query.page ?? DEFAULT_PAGE;
    const pageSize = Math.min(query.pageSize ?? DEFAULT_PAGE_SIZE, MAX_PAGE_SIZE);
    const skip = (page - 1) * pageSize;

    const [total, rows] = await this.prisma.$transaction([
      this.prisma.application.count({ where }),
      this.prisma.application.findMany({
        where,
        orderBy: [{ createdAt: 'desc' }, { id: 'desc' }],
        skip,
        take: pageSize,
      }),
    ]);

    return {
      items: rows.map(toApplicationDto),
      total,
      page,
      pageSize,
    };
  }

  /** 管理详情：含 ip / userAgent；不存在 404（契约 §5） */
  async detail(id: string): Promise<ApplicationDetailDto> {
    const row = await this.prisma.application.findUnique({ where: { id } });
    if (!row) {
      throw notFoundException();
    }
    return toApplicationDetailDto(row);
  }

  /** 管理更新：status / adminNote 至少一项；不存在 404（契约 §6） */
  async update(id: string, dto: UpdateApplicationDto): Promise<ApplicationDto> {
    const hasStatus = dto.status !== undefined;
    const hasAdminNote = dto.adminNote !== undefined;
    if (!hasStatus && !hasAdminNote) {
      throw validationException([
        { field: 'body', message: MESSAGES.atLeastOneField },
      ]);
    }

    const existing = await this.prisma.application.findUnique({
      where: { id },
      select: { id: true },
    });
    if (!existing) {
      throw notFoundException();
    }

    const data: Prisma.ApplicationUpdateInput = {};
    if (hasStatus) {
      data.status = dto.status;
    }
    if (hasAdminNote) {
      data.adminNote = dto.adminNote;
    }

    try {
      const row = await this.prisma.application.update({
        where: { id },
        data,
      });
      return toApplicationDto(row);
    } catch (error) {
      if (isRecordNotFound(error)) {
        throw notFoundException();
      }
      throw error;
    }
  }

  /**
   * categories：逐项 trim、去空、去重，且必须属于该站点已存在的品类（查 categories 表）。
   * 结构/数量错误 → 400 categories；未知 slug → 400 并列出非法项。
   */
  private async normalizeCategories(
    site: SiteCode,
    raw: unknown,
  ): Promise<NormalizedCategories> {
    if (!Array.isArray(raw)) {
      throw validationException([
        { field: 'categories', message: MESSAGES.categories },
      ]);
    }

    const items: string[] = [];
    for (const value of raw) {
      if (typeof value !== 'string') {
        throw validationException([
          { field: 'categories', message: MESSAGES.categoryItem },
        ]);
      }
      const trimmed = value.trim();
      if (trimmed.length === 0) {
        throw validationException([
          { field: 'categories', message: MESSAGES.categoryItem },
        ]);
      }
      items.push(trimmed);
    }

    if (items.length < LIMITS.categoriesMin || items.length > LIMITS.categoriesMax) {
      throw validationException([
        { field: 'categories', message: MESSAGES.categories },
      ]);
    }

    const unique = Array.from(new Set(items));
    const allowedRows = await this.prisma.category.findMany({
      where: { site },
      select: { slug: true, nameZh: true, nameEn: true },
    });
    const allowed = new Set(allowedRows.map((row) => row.slug));
    const unknown = unique.filter((slug) => !allowed.has(slug));
    if (unknown.length > 0) {
      throw validationException([
        {
          field: 'categories',
          message: `Unknown categories for site ${site}: ${unknown.join(', ')}`,
        },
      ]);
    }

    const nameBySlug = new Map<string, string>(
      allowedRows.map(
        (row) => [row.slug, site === 'en' ? row.nameEn : row.nameZh] as const,
      ),
    );
    return {
      slugs: unique,
      labels: unique.map((slug) => nameBySlug.get(slug) ?? slug),
    };
  }
}

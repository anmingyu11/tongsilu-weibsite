import { Injectable } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import type { SiteCode } from '../applications/application.constants';

/** GET /meta/categories 的列表项（契约 §2 示例字段） */
export interface CategoryMetaItem {
  slug: string;
  nameZh: string;
  nameEn: string;
  audience: string;
  businessModel: string;
  highlights: string;
  compliance: string;
  priority: string;
  sortOrder: number;
}

export interface CategoryMetaResult {
  site: SiteCode;
  items: CategoryMetaItem[];
}

@Injectable()
export class MetaService {
  constructor(private readonly prisma: PrismaService) {}

  async listCategories(site: SiteCode): Promise<CategoryMetaResult> {
    const rows = await this.prisma.category.findMany({
      where: { site },
      orderBy: [{ sortOrder: 'asc' }, { slug: 'asc' }],
      select: {
        slug: true,
        nameZh: true,
        nameEn: true,
        audience: true,
        businessModel: true,
        highlights: true,
        compliance: true,
        priority: true,
        sortOrder: true,
      },
    });

    return {
      site,
      items: rows.map((row) => ({
        slug: row.slug,
        nameZh: row.nameZh,
        nameEn: row.nameEn,
        audience: row.audience,
        businessModel: row.businessModel,
        highlights: row.highlights,
        compliance: row.compliance,
        priority: row.priority,
        sortOrder: row.sortOrder,
      })),
    };
  }
}

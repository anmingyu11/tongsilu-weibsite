/**
 * 种子脚本：把 prisma/categories.json（来源：../通丝路双站品类与内容规划表.xlsx，
 * sheet「双站品类规划」，10 条 = 国内 4 + 海外 6）按 site + slug 幂等 upsert 到 categories 表。
 *
 * 运行：npm run db:seed（= prisma db seed）。重复执行不会产生重复数据。
 */
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { config as loadEnv } from 'dotenv';
import { PrismaClient } from '@prisma/client';

// 允许从任意 cwd 运行（npm run db:seed 在 backend/ 下）：显式读取 backend/.env
loadEnv({ path: join(__dirname, '..', '.env') });

const SITES = ['cn', 'en'] as const;
type Site = (typeof SITES)[number];

interface SeedCategory {
  site: Site;
  slug: string;
  nameZh: string;
  nameEn: string;
  audience: string;
  businessModel: string;
  highlights: string;
  geoContent: string;
  compliance: string;
  aiCapabilities: string;
  priority: string;
  sortOrder: number;
}

const TEXT_FIELDS = [
  'nameZh',
  'nameEn',
  'audience',
  'businessModel',
  'highlights',
  'geoContent',
  'compliance',
  'aiCapabilities',
  'priority',
] as const;

const CATEGORIES_FILE = join(__dirname, 'categories.json');

function loadCategories(): SeedCategory[] {
  const raw = readFileSync(CATEGORIES_FILE, 'utf8');
  const parsed: unknown = JSON.parse(raw);
  if (!Array.isArray(parsed)) {
    throw new Error(`${CATEGORIES_FILE} 必须是 JSON 数组`);
  }
  const rows: SeedCategory[] = [];
  const seen = new Set<string>();
  for (const [index, item] of parsed.entries()) {
    if (typeof item !== 'object' || item === null) {
      throw new Error(`categories.json[${index}] 不是对象`);
    }
    const row = item as Record<string, unknown>;
    const site = row.site;
    if (site !== 'cn' && site !== 'en') {
      throw new Error(`categories.json[${index}].site 非法: ${String(site)}`);
    }
    const slug = row.slug;
    if (typeof slug !== 'string' || slug.trim().length === 0) {
      throw new Error(`categories.json[${index}].slug 缺失或为空`);
    }
    for (const field of TEXT_FIELDS) {
      if (typeof row[field] !== 'string') {
        throw new Error(`categories.json[${index}].${field} 必须是字符串`);
      }
    }
    if (typeof row.sortOrder !== 'number' || !Number.isInteger(row.sortOrder)) {
      throw new Error(`categories.json[${index}].sortOrder 必须是整数`);
    }
    const key = `${site}/${slug}`;
    if (seen.has(key)) {
      throw new Error(`categories.json 存在重复的 site+slug: ${key}`);
    }
    seen.add(key);
    rows.push({
      site,
      slug: slug.trim(),
      nameZh: row.nameZh as string,
      nameEn: row.nameEn as string,
      audience: row.audience as string,
      businessModel: row.businessModel as string,
      highlights: row.highlights as string,
      geoContent: row.geoContent as string,
      compliance: row.compliance as string,
      aiCapabilities: row.aiCapabilities as string,
      priority: row.priority as string,
      sortOrder: row.sortOrder,
    });
  }
  return rows;
}

async function main(): Promise<void> {
  if (!process.env.DATABASE_URL) {
    throw new Error(
      '缺少 DATABASE_URL：请确认 backend/.env 已配置（可复制 .env.example）',
    );
  }

  const rows = loadCategories();
  const prisma = new PrismaClient();
  let created = 0;
  let updated = 0;

  try {
    for (const row of rows) {
      const data = {
        site: row.site,
        slug: row.slug,
        nameZh: row.nameZh,
        nameEn: row.nameEn,
        audience: row.audience,
        businessModel: row.businessModel,
        highlights: row.highlights,
        geoContent: row.geoContent,
        compliance: row.compliance,
        aiCapabilities: row.aiCapabilities,
        priority: row.priority,
        sortOrder: row.sortOrder,
      };
      const where = { site_slug: { site: row.site, slug: row.slug } };
      const existing = await prisma.category.findUnique({
        where,
        select: { id: true },
      });
      await prisma.category.upsert({
        where,
        create: data,
        update: data,
      });
      if (existing) {
        updated += 1;
      } else {
        created += 1;
      }
    }

    const grouped = await prisma.category.groupBy({
      by: ['site'],
      _count: { _all: true },
      orderBy: { site: 'asc' },
    });
    const summary = grouped
      .map((group) => `${group.site}=${group._count._all}`)
      .join(', ');

    console.log(
      `[seed] categories.json: ${rows.length} 条；本次新建 ${created}，更新 ${updated}；库内现有 ${summary}`,
    );

    const expected = { cn: 4, en: 6 };
    for (const site of SITES) {
      const actual = grouped.find((group) => group.site === site)?._count._all ?? 0;
      if (actual < expected[site]) {
        console.warn(
          `[seed] 警告：${site} 站品类数为 ${actual}，少于预期的 ${expected[site]}（种子文件可能不完整）`,
        );
      }
    }
  } finally {
    await prisma.$disconnect();
  }
}

main().catch((error: unknown) => {
  console.error('[seed] 失败:', error instanceof Error ? error.message : error);
  process.exit(1);
});

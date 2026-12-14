/**
 * schema.org 结构化数据构造器。
 *
 * 只输出能确认的事实：
 * - Product 不带 offers / aggregateRating / review（站内没有真实价格、评分、评价）
 * - Organization 不带 sameAs / address（没有可确认的社媒账号与对外地址）
 * - 参数类字段（材质、起订量、交期…）挂 confirmed 标记，未确认的不进结构化数据
 */
import { CATALOG } from "@/lib/catalog";
import type { ProductLine, ProductLineFaq } from "@/lib/seo/product-lines";
import {
  CONTACT_EMAIL,
  LOGO_PATH,
  SITE_URL,
  SITES,
  absoluteUrl,
  type SiteLocale,
} from "@/lib/seo/site";

type JsonLdNode = Record<string, unknown>;

export const ORGANIZATION_ID = `${SITE_URL}/#organization`;

/** 品牌主体（中英两站共用同一个实体） */
export function organizationSchema(): JsonLdNode {
  return {
    "@type": "Organization",
    "@id": ORGANIZATION_ID,
    name: SITES.en.legalName,
    alternateName: SITES.zh.legalName,
    url: SITE_URL,
    logo: {
      "@type": "ImageObject",
      url: absoluteUrl(LOGO_PATH),
    },
    email: CONTACT_EMAIL,
    contactPoint: [
      {
        "@type": "ContactPoint",
        contactType: "sales",
        email: CONTACT_EMAIL,
        availableLanguage: ["zh-CN", "en"],
      },
    ],
  };
}

/** 站点实体（每个语言版本一个） */
export function webSiteSchema(locale: SiteLocale): JsonLdNode {
  const site = SITES[locale];
  return {
    "@type": "WebSite",
    "@id": `${absoluteUrl(site.home)}#website`,
    url: absoluteUrl(site.home),
    name: site.brand,
    inLanguage: site.lang,
    publisher: { "@id": ORGANIZATION_ID },
  };
}

export function breadcrumbSchema(
  items: Array<{ name: string; path: string }>,
): JsonLdNode {
  return {
    "@type": "BreadcrumbList",
    itemListElement: items.map((item, index) => ({
      "@type": "ListItem",
      position: index + 1,
      name: item.name,
      item: absoluteUrl(item.path),
    })),
  };
}

/**
 * 产品线实体。没有真实价格 / 评分 / 库存，因此不输出 offers、aggregateRating、
 * review；Google 商品富媒体结果需要这些字段，本站在补齐真实数据前不会触发。
 */
export function productLineSchema(
  line: ProductLine,
  locale: SiteLocale,
  url: string,
): JsonLdNode {
  const copy = line[locale];
  const site = SITES[locale];
  const catalogName = line.categorySlug
    ? CATALOG[locale === "zh" ? "cn" : "en"].find(
        (category) => category.slug === line.categorySlug,
      )?.name
    : undefined;

  const properties = copy.specs
    .filter((spec) => spec.confirmed)
    .map((spec) => ({
      "@type": "PropertyValue",
      name: spec.label,
      value: spec.value,
    }));

  return {
    "@type": "Product",
    "@id": `${url}#product`,
    name: copy.name,
    description: copy.seo.description,
    url,
    category: catalogName ?? copy.name,
    brand: { "@type": "Brand", name: site.brand },
    manufacturer: { "@id": ORGANIZATION_ID },
    additionalProperty: properties,
  };
}

export function faqSchema(faq: ProductLineFaq[]): JsonLdNode {
  return {
    "@type": "FAQPage",
    mainEntity: faq.map((item) => ({
      "@type": "Question",
      name: item.question,
      acceptedAnswer: { "@type": "Answer", text: item.answer },
    })),
  };
}

export function itemListSchema(
  items: Array<{ name: string; path: string }>,
  name: string,
): JsonLdNode {
  return {
    "@type": "ItemList",
    name,
    numberOfItems: items.length,
    itemListElement: items.map((item, index) => ({
      "@type": "ListItem",
      position: index + 1,
      name: item.name,
      url: absoluteUrl(item.path),
    })),
  };
}

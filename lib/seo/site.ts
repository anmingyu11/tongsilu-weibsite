/**
 * 站点级 SEO / GEO 常量：域名、品牌主体、中英双语路由。
 *
 * 生产环境必须配置 NEXT_PUBLIC_SITE_URL（canonical / hreflang / sitemap /
 * llms.txt 都会真实写出这个域名），未配置时回落到本地开发地址，
 * 避免在缺少域名的情况下编造一个不存在的站点地址。
 */

export type SiteLocale = "zh" | "en";

export const SITE_URL = (
  process.env.NEXT_PUBLIC_SITE_URL || "http://localhost:3300"
).replace(/\/+$/, "");

/** 真实在用的联系邮箱（与 /lib/en-content.ts 保持一致） */
export const CONTACT_EMAIL = "zr757354552@qq.com";

/** 真实存在的品牌标识文件，用于 Organization.logo */
export const LOGO_PATH = "/images/brand/footer-emblem.png";

export type SiteConfig = {
  /** 站点语言（<html lang> 与 schema inLanguage 共用） */
  lang: "zh-CN" | "en";
  /** hreflang 取值 */
  hreflang: "zh-CN" | "en";
  /** 品牌名 */
  brand: string;
  /** 工商主体名称 */
  legalName: string;
  /** 首页 */
  home: string;
  /** 产品线索引页 */
  products: string;
  /** 申请 / 询价页 */
  partner: string;
  /** 询价入口（带意图参数） */
  quote: string;
  /** 社交分享图（复用站内真实首屏图，不伪造产品图） */
  ogImage: string;
  ogLocale: string;
};

export const SITES: Record<SiteLocale, SiteConfig> = {
  zh: {
    lang: "zh-CN",
    hreflang: "zh-CN",
    brand: "通丝路集团",
    legalName: "上海通丝路国际贸易有限公司",
    home: "/",
    products: "/products",
    partner: "/partner",
    quote: "/partner?intent=quote",
    ogImage: "/images/cn/hero.jpg",
    ogLocale: "zh_CN",
  },
  en: {
    lang: "en",
    hreflang: "en",
    brand: "TONG SILU GROUP",
    legalName: "Shanghai Tong Silu International Trading Co., Ltd.",
    home: "/en",
    products: "/en/products",
    partner: "/en/partner",
    quote: "/en/partner?intent=quote",
    ogImage: "/images/en/hero-bg.webp",
    ogLocale: "en_US",
  },
};

/** 相对路径 → 绝对 URL（结构化数据与 sitemap 要求绝对地址） */
export function absoluteUrl(path: string): string {
  if (!path || path === "/") return SITE_URL;
  const suffix = path.startsWith("/") ? path : `/${path}`;
  return `${SITE_URL}${suffix}`;
}

/**
 * 中英互译页面的 hreflang 映射。
 * x-default 指向中文站（未命中语言的访客由 proxy.ts 再行分流）。
 */
export function languageAlternates(zhPath: string, enPath: string) {
  return {
    "zh-CN": zhPath,
    en: enPath,
    "x-default": zhPath,
  };
}

/** 产品线详情页路径 */
export function productPath(locale: SiteLocale, slug: string): string {
  return `${SITES[locale].products}/${slug}`;
}

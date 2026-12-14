import type { Metadata } from "next";
import { SITES, languageAlternates, type SiteLocale } from "@/lib/seo/site";

/**
 * 统一的页面 metadata 生成：canonical + hreflang + OG + Twitter 卡片。
 *
 * 所有 URL 用相对路径，由 layout 里的 metadataBase 拼成绝对地址；
 * OG/Twitter 复用站内真实首屏图，不伪造产品图。
 */
export function pageMetadata(options: {
  locale: SiteLocale;
  title: string;
  description: string;
  /** 本页路径 */
  path: string;
  /** 中文版对应路径（hreflang zh-CN / x-default） */
  zhPath: string;
  /** 英文版对应路径（hreflang en） */
  enPath: string;
  type?: "website" | "article";
}): Metadata {
  const site = SITES[options.locale];

  return {
    title: options.title,
    description: options.description,
    alternates: {
      canonical: options.path,
      languages: languageAlternates(options.zhPath, options.enPath),
    },
    openGraph: {
      type: options.type ?? "website",
      title: options.title,
      description: options.description,
      url: options.path,
      siteName: site.brand,
      locale: site.ogLocale,
      alternateLocale: options.locale === "zh" ? "en_US" : "zh_CN",
      images: [{ url: site.ogImage, alt: site.brand }],
    },
    twitter: {
      card: "summary_large_image",
      title: options.title,
      description: options.description,
      images: [site.ogImage],
    },
  };
}

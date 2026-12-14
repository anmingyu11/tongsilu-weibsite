import type { MetadataRoute } from "next";
import { PRODUCT_LINES } from "@/lib/seo/product-lines";
import { SITES, absoluteUrl, productPath } from "@/lib/seo/site";

/**
 * 中英双站 sitemap。
 *
 * 每个 URL 都带上对方语言版本（xhtml:link hreflang），与页面里的
 * canonical / hreflang 保持一致；不写 lastModified（站内没有可核实的
 * 内容更新时间，宁可不给也不编造）。
 */

type Entry = {
  zh: string;
  en: string;
  changeFrequency: "weekly" | "monthly";
  priority: number;
};

const ENTRIES: Entry[] = [
  { zh: SITES.zh.home, en: SITES.en.home, changeFrequency: "weekly", priority: 1 },
  {
    zh: SITES.zh.products,
    en: SITES.en.products,
    changeFrequency: "monthly",
    priority: 0.9,
  },
  ...PRODUCT_LINES.map((line) => ({
    zh: productPath("zh", line.slug),
    en: productPath("en", line.slug),
    changeFrequency: "monthly" as const,
    priority: 0.8,
  })),
  {
    zh: SITES.zh.partner,
    en: SITES.en.partner,
    changeFrequency: "monthly",
    priority: 0.6,
  },
];

export default function sitemap(): MetadataRoute.Sitemap {
  return ENTRIES.flatMap((entry) => {
    const languages = {
      "zh-CN": absoluteUrl(entry.zh),
      en: absoluteUrl(entry.en),
      "x-default": absoluteUrl(entry.zh),
    };
    return [entry.zh, entry.en].map((path) => ({
      url: absoluteUrl(path),
      changeFrequency: entry.changeFrequency,
      priority: entry.priority,
      alternates: { languages },
    }));
  });
}

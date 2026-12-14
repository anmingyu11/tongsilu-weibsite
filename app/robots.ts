import type { MetadataRoute } from "next";
import { SITE_URL } from "@/lib/seo/site";

/**
 * 生成式搜索（GEO）场景下需要显式放行的 AI 抓取 / 检索代理。
 * 这些规则只声明「允许抓取」，不涉及把内容用于训练的额外授权。
 */
const AI_CRAWLERS = [
  "GPTBot",
  "OAI-SearchBot",
  "ChatGPT-User",
  "ClaudeBot",
  "Claude-SearchBot",
  "PerplexityBot",
  "Google-Extended",
  "Applebot-Extended",
];

export default function robots(): MetadataRoute.Robots {
  return {
    rules: [
      {
        userAgent: "*",
        allow: "/",
        // 管理台不参与收录（页面本身也带 noindex）
        disallow: ["/admin"],
      },
      {
        userAgent: AI_CRAWLERS,
        allow: "/",
        disallow: ["/admin"],
      },
    ],
    sitemap: `${SITE_URL}/sitemap.xml`,
  };
}

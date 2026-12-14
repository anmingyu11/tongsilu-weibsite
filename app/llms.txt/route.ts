import { PRODUCT_LINES, PRODUCT_INDEX_COPY } from "@/lib/seo/product-lines";
import { CONTACT_EMAIL, SITES, absoluteUrl, productPath } from "@/lib/seo/site";

/**
 * /llms.txt —— 面向大模型 / AI 检索代理的站点摘要（llms.txt 约定）。
 * 内容从 lib/seo/product-lines.ts 生成，与页面、结构化数据同源，避免漂移。
 */

export const dynamic = "force-static";

function buildLlmsTxt(): string {
  const sections = PRODUCT_LINES.map((product) => {
    const zh = product.zh;
    const en = product.en;
    return [
      `### ${zh.name} / ${en.name}`,
      `- 中文：${absoluteUrl(productPath("zh", product.slug))}`,
      `- English: ${absoluteUrl(productPath("en", product.slug))}`,
      `- 摘要：${zh.summary}`,
      `- Summary: ${en.summary}`,
      `- 可核对信息 / Verifiable facts: ${zh.specs
        .filter((spec) => spec.confirmed)
        .map((spec) => `${spec.label}=${spec.value}`)
        .join("; ")}`,
      "",
    ].join("\n");
  });

  return [
    "# 通丝路集团 · TONG SILU GROUP",
    "",
    "> 中英双语的全球选品与贸易站点。主营六条产品线：格鲁吉亚红酒、贵州白酒、甘肃党参/黄芪/当归、宠物用品、饰品、外包装盒。",
    "> A bilingual (Chinese / English) sourcing and trading site covering six product lines: Georgian wine, Guizhou baijiu, Gansu codonopsis/astragalus/angelica, pet supplies, jewelry and packaging boxes.",
    "",
    "## 语言版本 / Language versions",
    "",
    `- 中文（zh-CN）：${absoluteUrl(SITES.zh.home)}`,
    `- English (en)：${absoluteUrl(SITES.en.home)}`,
    "",
    "## 站点结构 / Site structure",
    "",
    `- 产品线索引 / Product lines：${absoluteUrl(SITES.zh.products)} 、 ${absoluteUrl(SITES.en.products)}`,
    `- 合作与询价 / Partner and quote：${absoluteUrl(SITES.zh.partner)} 、 ${absoluteUrl(SITES.en.partner)}`,
    `- 站点地图 / Sitemap：${absoluteUrl("/sitemap.xml")}`,
    "",
    "## 产品线 / Product lines",
    "",
    sections.join("\n"),
    "## 数据口径 / Data policy",
    "",
    `- ${PRODUCT_INDEX_COPY.zh.notice}`,
    "- 页面与结构化数据中不出现价格、评分、评价、认证等级与库存数量；这些信息一律以询价和订单确认为准。",
    "- 结构化数据使用 schema.org 的 Organization、WebSite、Product、BreadcrumbList、FAQPage、ItemList，未使用 Offer / AggregateRating / Review。",
    "",
    "## 联系方式 / Contact",
    "",
    `- Email：${CONTACT_EMAIL}`,
    `- 公司 / Company：${SITES.zh.legalName}（${SITES.en.legalName}）`,
    "",
    "## 机器接口 / Machine interface",
    "",
    "- 本站当前**没有**提供 MCP 或 webMCP 端点，也没有可调用的商品查询 API；对外可编程入口仅为 robots.txt、sitemap.xml、本文件与页面内的 JSON-LD。",
    "- This site currently exposes **no** MCP or webMCP endpoint and no product query API. Programmatic surfaces are limited to robots.txt, sitemap.xml, this file and the JSON-LD embedded in pages.",
    "",
  ].join("\n");
}

export function GET() {
  return new Response(buildLlmsTxt(), {
    headers: {
      "Content-Type": "text/plain; charset=utf-8",
      "Cache-Control": "public, max-age=3600",
    },
  });
}

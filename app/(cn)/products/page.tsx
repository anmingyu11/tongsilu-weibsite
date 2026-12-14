import type { Metadata } from "next";
import { ProductLinesIndex } from "@/components/products/product-lines";
import JsonLd from "@/components/seo/json-ld";
import SiteFooter from "@/components/site-footer";
import SiteNav from "@/components/site-nav";
import { pageMetadata } from "@/lib/seo/metadata";
import { PRODUCT_LINES } from "@/lib/seo/product-lines";
import { breadcrumbSchema, itemListSchema } from "@/lib/seo/schema";
import { SITES, productPath } from "@/lib/seo/site";

export const metadata: Metadata = pageMetadata({
  locale: "zh",
  title: "产品线 · 六条主营产品线｜通丝路集团",
  description:
    "通丝路六条主营产品线：格鲁吉亚红酒、贵州白酒、甘肃党参/黄芪/当归、宠物用品、饰品与外包装盒。公开可核对的信息维度，价格、认证与交期以询价和订单确认为准。",
  path: SITES.zh.products,
  zhPath: SITES.zh.products,
  enPath: SITES.en.products,
});

export default function ProductsPage() {
  return (
    <>
      <SiteNav linksBase="/" activeHref={null} />
      <main>
        <ProductLinesIndex locale="zh" />
      </main>
      <SiteFooter linksBase="/" />
      <JsonLd
        nodes={[
          breadcrumbSchema([
            { name: "首页", path: SITES.zh.home },
            { name: "产品线", path: SITES.zh.products },
          ]),
          itemListSchema(
            PRODUCT_LINES.map((line) => ({
              name: line.zh.name,
              path: productPath("zh", line.slug),
            })),
            "通丝路产品线",
          ),
        ]}
      />
    </>
  );
}

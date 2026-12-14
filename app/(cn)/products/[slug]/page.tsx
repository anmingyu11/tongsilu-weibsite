import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { ProductLineDetail } from "@/components/products/product-lines";
import JsonLd from "@/components/seo/json-ld";
import SiteFooter from "@/components/site-footer";
import SiteNav from "@/components/site-nav";
import { pageMetadata } from "@/lib/seo/metadata";
import { getProductLine, productLineSlugs } from "@/lib/seo/product-lines";
import {
  breadcrumbSchema,
  faqSchema,
  productLineSchema,
} from "@/lib/seo/schema";
import { SITES, absoluteUrl, productPath } from "@/lib/seo/site";

type PageProps = { params: Promise<{ slug: string }> };

export function generateStaticParams() {
  return productLineSlugs().map((slug) => ({ slug }));
}

export async function generateMetadata({ params }: PageProps): Promise<Metadata> {
  const { slug } = await params;
  const line = getProductLine(slug);
  if (!line) return {};

  return pageMetadata({
    locale: "zh",
    title: `${line.zh.seo.title}｜通丝路集团`,
    description: line.zh.seo.description,
    path: productPath("zh", slug),
    zhPath: productPath("zh", slug),
    enPath: productPath("en", slug),
  });
}

export default async function ProductLinePage({ params }: PageProps) {
  const { slug } = await params;
  const line = getProductLine(slug);
  if (!line) notFound();

  const zhPath = productPath("zh", slug);
  const url = absoluteUrl(zhPath);

  return (
    <>
      <SiteNav linksBase="/" activeHref={null} />
      <main>
        <ProductLineDetail locale="zh" line={line} />
      </main>
      <SiteFooter linksBase="/" />
      <JsonLd
        nodes={[
          productLineSchema(line, "zh", url),
          breadcrumbSchema([
            { name: "首页", path: SITES.zh.home },
            { name: "产品线", path: SITES.zh.products },
            { name: line.zh.name, path: zhPath },
          ]),
          faqSchema(line.zh.faq),
        ]}
      />
    </>
  );
}
